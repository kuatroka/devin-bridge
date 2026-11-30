// Minimal /v1-only forwarder for exposing 9Router's API over Tailscale Funnel
// without exposing the dashboard or admin /api routes on port 20128.
// Used by Amp's server-side Custom URL model-routing connection.
//
// Security boundary:
// - Every request must carry X-9Router-Gateway-Token.
// - Only the exact /v1 routes below are routed upstream.
// - Only an allowlist of request headers is forwarded.
// - The gateway token is never forwarded upstream.

import { readFileSync } from "node:fs";
import { timingSafeEqual } from "node:crypto";

const UPSTREAM = (process.env.V1_PROXY_UPSTREAM || "http://127.0.0.1:20128").replace(/\/+$/, "");
const PORT = Number(process.env.V1_PROXY_PORT || 20131);
const TOKEN_FILE = process.env.V1_PROXY_TOKEN_FILE || `${process.env.HOME}/.9router/amp-gateway-token`;
const ENABLE_TEST_ROUTES = process.env.V1_PROXY_ENABLE_TEST_ROUTES === "1";
const MAX_BODY_BYTES = Number(process.env.V1_PROXY_MAX_BODY_BYTES || 64 * 1024 * 1024);

const TOKEN = readFileSync(TOKEN_FILE, "utf8").trim();
if (TOKEN.length < 32) {
  console.error(`gateway token in ${TOKEN_FILE} is missing or too short`);
  process.exit(1);
}

const ALLOWED_PATHS = new Set([
  "/v1/chat/completions",
  "/v1/messages",
  "/v1/responses",
  "/v1/models",
]);

const FORWARD_HEADERS = new Set([
  "authorization",
  "content-type",
  "accept",
  "x-amp-thread-id",
  "anthropic-version",
  "anthropic-beta",
  "openai-beta",
  "user-agent",
]);

const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

function authorized(req: Request): boolean {
  const provided = req.headers.get("x-9router-gateway-token") || "";
  const a = Buffer.from(provided);
  const b = Buffer.from(TOKEN);
  return a.length === b.length && timingSafeEqual(a, b);
}

function log(event: Record<string, unknown>) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), ...event }));
}

Bun.serve({
  hostname: "127.0.0.1",
  port: PORT,
  // Bun drops a connection after 10 s of silence by default. Reasoning models
  // can stay quiet longer before their first byte, so allow the maximum.
  idleTimeout: 255,
  async fetch(req) {
    const started = performance.now();
    const url = new URL(req.url);
    const threadID = req.headers.get("x-amp-thread-id") || undefined;

    // Test route is only compiled into the public surface when explicitly enabled.
    // It lets us measure Amp's provider timeout without sending traffic upstream.
    if (ENABLE_TEST_ROUTES && url.pathname === "/v1/__test/chat/completions") {
      if (!authorized(req)) {
        log({ event: "reject", reason: "auth", method: req.method, path: url.pathname, threadID });
        return json(401, { error: "unauthorized" });
      }
      const requested = Number(req.headers.get("x-test-delay") || "12");
      const seconds = Number.isFinite(requested) ? Math.min(Math.max(requested, 0), 60) : 12;
      log({ event: "test_delay_start", seconds, threadID });
      await Bun.sleep(seconds * 1000);
      log({ event: "test_delay_end", seconds, threadID, ms: Math.round(performance.now() - started) });
      return json(200, {
        id: "test-delay",
        object: "chat.completion",
        created: Math.floor(Date.now() / 1000),
        model: "test/delay",
        choices: [
          {
            index: 0,
            message: { role: "assistant", content: "OK" },
            finish_reason: "stop",
          },
        ],
        usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
      });
    }

    // Hide every path outside the public API, including the dashboard and admin routes.
    if (!ALLOWED_PATHS.has(url.pathname)) {
      log({ event: "reject", reason: "path", method: req.method, path: url.pathname, threadID });
      return json(404, { error: "not found" });
    }

    if (!authorized(req)) {
      log({ event: "reject", reason: "auth", method: req.method, path: url.pathname, threadID });
      return json(401, { error: "unauthorized" });
    }

    const contentLength = Number(req.headers.get("content-length") || "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      log({ event: "reject", reason: "body_size", contentLength, threadID });
      return json(413, { error: "payload too large" });
    }

    const headers = new Headers();
    for (const [name, value] of req.headers) {
      const lower = name.toLowerCase();
      if (FORWARD_HEADERS.has(lower)) headers.set(name, value);
    }
    for (const name of HOP_BY_HOP) headers.delete(name);

    const target = UPSTREAM + url.pathname + url.search;
    try {
      const upstream = await fetch(target, {
        method: req.method,
        headers,
        body: req.method === "GET" || req.method === "HEAD" ? undefined : req.body,
        redirect: "manual",
      });
      const responseHeaders = new Headers(upstream.headers);
      // Bun's fetch hands back a decompressed body, so the upstream framing and
      // content-coding headers no longer describe what we send. Passing
      // content-encoding through makes the client try to gunzip plain JSON and
      // the response dies at the proxy. transfer-encoding and connection are
      // hop-by-hop and get reframed by our own server.
      for (const name of [
        "set-cookie",
        "server",
        "x-powered-by",
        "content-encoding",
        "content-length",
        "transfer-encoding",
        "connection",
        "keep-alive",
      ]) {
        responseHeaders.delete(name);
      }
      const ms = Math.round(performance.now() - started);
      log({
        event: "proxy",
        method: req.method,
        path: url.pathname,
        status: upstream.status,
        ms,
        threadID,
      });
      return new Response(upstream.body, {
        status: upstream.status,
        headers: responseHeaders,
      });
    } catch (error) {
      const ms = Math.round(performance.now() - started);
      log({
        event: "proxy_error",
        method: req.method,
        path: url.pathname,
        ms,
        threadID,
        error: String(error),
      });
      return json(502, { error: "upstream unavailable" });
    }
  },
});

log({
  event: "listen",
  port: PORT,
  upstream: UPSTREAM,
  auth: "required",
  testRoutes: ENABLE_TEST_ROUTES,
});
