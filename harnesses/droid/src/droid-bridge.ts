import { readFileSync } from "node:fs";
import { Database } from "bun:sqlite";
import { streamDevin } from "./provider.ts";
import { MODEL_IDS, MODEL_ALIASES, DEEPSEEK_DEVIN_UIDS } from "./generated-catalog.ts";

const HOST = process.env.HOST ?? "127.0.0.1";
const PORT = Number(process.env.PORT ?? 20130);
const MODEL_PREFIX = "devin";
const CANONICAL_PREFIX_RE = new RegExp(`^${MODEL_PREFIX}/`);
const DEVIN_BASE_URL = "https://server.codeium.com";
const CREDENTIALS_PATH = "/Users/yo_macbook/.local/share/devin/credentials.toml";
const DEVIN_MAX_TOKENS = 128_000;
const ROUTER_BASE_URL = "http://127.0.0.1:20128/v1";
const ROUTER_DB_PATH = "/Users/yo_macbook/.9router/db/data.sqlite";

function readToken(): string {
	const text = requireText(CREDENTIALS_PATH);
	const match = text.match(/^windsurf_api_key\s*=\s*"((?:\\.|[^"\\])*)"\s*$/m);
	if (!match) throw new Error("windsurf_api_key is missing from Devin credentials");
	return match[1].replace(/\\(["\\])/g, "$1");
}

let cachedRouterKey: string | undefined;
function readRouterKey(): string {
	if (cachedRouterKey) return cachedRouterKey;
	const db = new Database(ROUTER_DB_PATH, { readonly: true });
	try {
		const row = db.query("SELECT key FROM apiKeys WHERE isActive = 1 ORDER BY (name = 'Default Key') DESC, createdAt ASC LIMIT 1").get() as { key: string } | null;
		if (!row?.key) throw new Error("no active 9Router API key found");
		cachedRouterKey = row.key;
		return row.key;
	} finally {
		db.close();
	}
}

function requireText(path: string): string {
	return readFileSync(path, "utf8");
}

function textParts(value: unknown): { type: "text"; text: string }[] {
	if (typeof value === "string") return [{ type: "text", text: value }];
	if (!Array.isArray(value)) return [];
	const result: { type: "text"; text: string }[] = [];
	for (const part of value) {
		if (!part || typeof part !== "object") continue;
		const p = part as Record<string, any>;
		if (p.type === "text" && typeof p.text === "string") result.push({ type: "text", text: p.text });
	}
	return result;
}

function imageAndTextParts(value: unknown): any[] {
	if (typeof value === "string") return [{ type: "text", text: value }];
	if (!Array.isArray(value)) return [];
	const result: any[] = [];
	for (const part of value) {
		if (!part || typeof part !== "object") continue;
		const p = part as Record<string, any>;
		if (p.type === "text" && typeof p.text === "string") {
			result.push({ type: "text", text: p.text });
			continue;
		}
		const url = p.image_url?.url;
		if (p.type === "image_url" && typeof url === "string" && url.startsWith("data:")) {
			const match = url.match(/^data:([^;,]+);base64,(.*)$/s);
			if (match) result.push({ type: "image", mimeType: match[1], data: match[2] });
		}
	}
	return result;
}

function parseArguments(value: unknown): Record<string, any> {
	if (typeof value !== "string") return value && typeof value === "object" ? value as Record<string, any> : {};
	try {
		const parsed = JSON.parse(value);
		return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
	} catch {
		return {};
	}
}

function toPiMessages(rawMessages: unknown[], modelId: string): { systemPrompt?: string; messages: any[] } {
	const system: string[] = [];
	const messages: any[] = [];
	for (const raw of rawMessages) {
		if (!raw || typeof raw !== "object") continue;
		const input = raw as Record<string, any>;
		const role = input.role;
		if (role === "system" || role === "developer") {
			const parts = textParts(input.content);
			system.push(parts.map(part => part.text).join(""));
			continue;
		}
		if (role === "user") {
			messages.push({ role: "user", content: imageAndTextParts(input.content), timestamp: Date.now() });
			continue;
		}
		if (role === "assistant") {
			const content: any[] = [];
			for (const part of imageAndTextParts(input.content)) content.push(part);
			if (typeof input.reasoning_content === "string" && input.reasoning_content) {
				content.unshift({ type: "thinking", thinking: input.reasoning_content });
			}
			for (const call of input.tool_calls ?? []) {
				const fn = call?.function ?? call;
				if (!fn || typeof fn.name !== "string") continue;
				content.push({
					type: "toolCall",
					id: String(call.id ?? `call_${messages.length}`),
					name: fn.name,
					arguments: parseArguments(fn.arguments),
				});
			}
			if (content.length > 0) {
				messages.push({
					role: "assistant",
					content,
					api: "devin-agent",
					provider: "devin",
					model: modelId,
					timestamp: Date.now(),
					usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } },
					stopReason: "stop",
				});
			}
			continue;
		}
		if (role === "tool") {
			messages.push({
				role: "toolResult",
				toolCallId: String(input.tool_call_id ?? "tool_call"),
				toolName: String(input.name ?? "tool"),
				content: textParts(input.content),
				isError: false,
				timestamp: Date.now(),
			});
		}
	}
	return { systemPrompt: system.length > 0 ? system.join("\n\n") : undefined, messages };
}

function toPiTools(rawTools: unknown): any[] | undefined {
	if (!Array.isArray(rawTools) || rawTools.length === 0) return undefined;
	const tools: any[] = [];
	for (const raw of rawTools) {
		if (!raw || typeof raw !== "object") continue;
		const item = raw as Record<string, any>;
		const fn = item.type === "function" ? item.function : item;
		if (!fn || typeof fn.name !== "string") continue;
		tools.push({
			name: fn.name,
			description: typeof fn.description === "string" ? fn.description : "",
			parameters: fn.parameters && typeof fn.parameters === "object" ? fn.parameters : { type: "object", properties: {} },
		});
	}
	return tools.length > 0 ? tools : undefined;
}

function modelFor(id: string): any {
	return {
		id,
		name: id.startsWith("swe-2-1-")
			? `SWE-2.1 ${id.split("-").at(-1)}`
			: id.startsWith("swe-2-flash-")
				? `SWE-2 Flash ${id.split("-").at(-1)}`
			: id.startsWith("swe-2-")
				? `SWE-2 ${id.split("-").at(-1)}`
			: id.startsWith("deepseek-")
				? `DeepSeek V4.1 Flash${id === "deepseek-v4.1-flash" ? "" : ` ${id.split("-").at(-1)}`}`
				: id.startsWith("gemini-4-carbon-")
					? `Gemini 4 Carbon ${id.split("-").at(-1)}`
				: id.startsWith("gemini-4-neon-")
					? `Gemini 4 Neon ${id.split("-").at(-1)}`
				: id.startsWith("gemini-4-hydrogen-")
					? `Gemini 4 Hydrogen ${id.split("-").at(-1)}`
				: id.startsWith("gpt-6-2-astra-")
					? `GPT-6.2 Astra ${id.split("-").at(-1)}`
				: id.startsWith("gpt-6-2-sol-")
					? `GPT-6.2 Sol ${id.split("-").at(-1)}`
				: id.startsWith("claude-haiku-5-5-")
					? `Claude Haiku 5.5 ${id.split("-").at(-1)}`
					: id.startsWith("claude-opus-5-5-")
						? `Claude Opus 5.5 ${id.split("-").at(-1)}`
						: `Claude Fable 5.1 ${id.split("-").at(-1)}`,
		api: "devin-agent",
		provider: "devin",
		reasoning: true,
		// GPT-6.2 Sol and Astra are restricted to Devin Local clients; the
		// provider switches the request metadata for these IDs.
		devinLocal: id.startsWith("gpt-6-2-sol-") || id.startsWith("gpt-6-2-astra-"),
		input: ["text", "image"],
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		contextWindow: 1_000_000,
		maxTokens: DEVIN_MAX_TOKENS,
	};
}

function completion(message: any, requestedModel: string): Record<string, any> {
	const text = (message.content ?? []).filter((part: any) => part.type === "text").map((part: any) => part.text).join("");
	const thinking = (message.content ?? []).filter((part: any) => part.type === "thinking").map((part: any) => part.thinking).join("");
	const calls = (message.content ?? [])
		.filter((part: any) => part.type === "toolCall")
		.map((part: any) => ({ id: part.id, type: "function", function: { name: part.name, arguments: JSON.stringify(part.arguments ?? {}) } }));
	return {
		id: message.responseId ?? `devin-${crypto.randomUUID()}`,
		object: "chat.completion",
		created: Math.floor(Date.now() / 1000),
		model: requestedModel,
		choices: [{ index: 0, message: { role: "assistant", content: calls.length > 0 ? null : text || null, ...(thinking ? { reasoning_content: thinking } : {}), ...(calls.length > 0 ? { tool_calls: calls } : {}) }, finish_reason: calls.length > 0 ? "tool_calls" : message.stopReason === "length" ? "length" : "stop" }],
		usage: {
			prompt_tokens: message.usage?.input ?? 0,
			completion_tokens: message.usage?.output ?? 0,
			total_tokens: message.usage?.totalTokens ?? 0,
		},
	};
}

function sse(data: unknown): string {
	return `data: ${JSON.stringify(data)}\n\n`;
}

function sseDone(): string {
	return "data: [DONE]\n\n";
}

// Devin's upstream fails intermittently (seen 2026-11-08 as bursts of 502s).
const SSE_HEADERS = { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "close" };
// Bun.serve caps idleTimeout at 255 s. Fast turns keep the current buffered
// response (and a real 502); long turns switch to an SSE response with
// keepalives so the proxy, tunnel, and 9Router all see an active stream.
const envMs = (name: string, fallback: number) => {
	const value = Number(process.env[name]);
	return Number.isFinite(value) && value >= 0 ? value : fallback;
};
const EARLY_STREAM_AFTER_MS = envMs("DEVIN_EARLY_STREAM_MS", 20_000);
const STREAM_HEARTBEAT_MS = envMs("DEVIN_STREAM_HEARTBEAT_MS", 10_000);
const STREAM_TIMEOUT = Symbol("stream-timeout");

function devinFailureResponse(message: any): Response {
	return Response.json({ error: { message: message.errorMessage ?? "Devin request failed", type: "server_error" } }, { status: 502 });
}

// Devin's upstream fails intermittently (seen 2026-11-08 as bursts of 502s).
// One pump drives every response shape. It owns exactly one upstream
// generation, iterates its incremental events, and translates them into OpenAI
// SSE text fed to a multiplexed sink: memory for fast buffered replies, plus
// the client stream once it attaches. An attempt may be retried only while it
// has produced no real content; once the first content delta is forwarded the
// client owns the stream, so a later failure is surfaced, never retried.
const DEVIN_RETRY_DELAYS_MS = [2_000, 5_000, 12_000];
const DEVIN_NON_RETRYABLE = /permission_denied|unauthenticated|invalid_argument|failed_precondition|context length|too long|exceed/i;
type DevinStreamStart = () => ReturnType<typeof streamDevin>;
type DevinStreamEvent = ReturnType<typeof streamDevin> extends AsyncIterable<infer E> ? E : never;
type DevinPump = {
	completion: Promise<any>;
	buffered: () => string;
	attach: (sink: (text: string) => void) => void;
};

function streamDevinWithRetry(label: string, request: Request, start: DevinStreamStart, requestedModel: string): DevinPump {
	const id = `devin-${crypto.randomUUID()}`;
	const created = Math.floor(Date.now() / 1000);
	const chunk = (delta: Record<string, any>, finishReason: string | null = null, usage?: any) => ({
		id,
		object: "chat.completion.chunk",
		created,
		model: requestedModel,
		choices: [{ index: 0, delta, finish_reason: finishReason }],
		...(usage ? { usage } : {}),
	});
	// The sink multiplexes memory and the live client stream: deltas always
	// accumulate in memory, and after `attach` they also flow straight to the
	// client. Fast turns reply from memory alone; slow turns replay memory once
	// at attach time, then stream the remainder as it arrives.
	const memory: string[] = [];
	let live: ((text: string) => void) | undefined;
	const emit = (text: string) => {
		memory.push(text);
		live?.(text);
	};
	const openToolIndexes = new Map<number, number>();
	let nextToolIndex = 0;
	const finishText = (message: any): string => sse(chunk({}, message.stopReason === "length" ? "length" : message.stopReason === "toolUse" ? "tool_calls" : "stop", {
		prompt_tokens: message?.usage?.input ?? 0,
		completion_tokens: message?.usage?.output ?? 0,
		total_tokens: message?.usage?.totalTokens ?? 0,
	}));
	const translate = (event: DevinStreamEvent): string | undefined => {
		switch (event.type) {
			case "start":
				return sse(chunk({ role: "assistant", content: null }));
			case "text_delta":
				return sse(chunk({ content: event.delta }));
			case "thinking_delta":
				return sse(chunk({ reasoning_content: event.delta }));
			case "toolcall_start": {
				// Tool calls stream arguments as JSON fragments; the index binds
				// every fragment of one call, and the first delta carries id, type,
				// and name with empty arguments per the OpenAI shape.
				const index = nextToolIndex++;
				openToolIndexes.set(event.contentIndex, index);
				const toolCall: any = event.partial?.content?.[event.contentIndex];
				return sse(chunk({
					tool_calls: [{
						index,
						id: String(toolCall?.id ?? `call_${index}`),
						type: "function",
						function: { name: toolCall?.name ?? "", arguments: "" },
					}],
				}));
			}
			case "toolcall_delta": {
				if (!event.delta) return undefined;
				const index = openToolIndexes.get(event.contentIndex) ?? 0;
				return sse(chunk({ tool_calls: [{ index, function: { arguments: event.delta } }] }));
			}
		}
		return undefined;
	};
	const completion = (async () => {
		// Deltas forward to the client the moment upstream produces them; that is
		// the whole point of the streaming path. Retry is therefore bounded by
		// what the client has already seen: an attempt that produced real content
		// can never be restarted (its tokens are already on the wire), so a later
		// failure surfaces as an SSE error. Only a pre-content failure retries,
		// and any partial output of a failed pre-content attempt is confined to
		// text and thinking deltas — clients treat them as the stream so far,
		// which a fresh attempt simply continues.
		let contentForwarded = false;
		for (let attempt = 0; ; attempt++) {
			let terminal: any;
			let attemptHasContent = false;
			try {
				for await (const event of start()) {
					if (event.type === "done") {
						terminal = event.message;
						// The finish/usage chunk emits here, inside the pump's own
						// control flow: emitting it in a consumer that awaits
						// `completion` races the upstream stream, which can push `done`
						// and close before the consumer's continuation ever runs.
						emit(finishText(terminal));
					} else if (event.type === "error") {
						terminal = event.error;
					} else {
						if (event.type === "text_delta" || event.type === "thinking_delta" || event.type === "toolcall_delta") {
							attemptHasContent = true;
							contentForwarded = true;
						}
						const text = translate(event);
						if (text !== undefined) emit(text);
					}
				}
			} catch (error) {
				terminal = { stopReason: "error", errorMessage: error instanceof Error ? error.message : String(error) };
			}
			const message = terminal ?? { stopReason: "error", errorMessage: "Devin stream ended without a terminal event" };
			if (message.stopReason !== "error") return message;
			if (contentForwarded || attemptHasContent) return message;
			const reason = message.errorMessage ?? "unknown error";
			const delay = DEVIN_RETRY_DELAYS_MS[attempt];
			const retry = delay !== undefined && !request.signal.aborted && !DEVIN_NON_RETRYABLE.test(reason);
			console.error(`[${new Date().toISOString()}] devin ${label} attempt ${attempt + 1} failed: ${reason}; ${retry ? `retrying in ${delay} ms` : "giving up"}`);
			if (!retry) return message;
			await Bun.sleep(delay + Math.floor(Math.random() * 1_000));
		}
	})();
	completion.catch(() => {});
	return {
		completion,
		buffered: () => memory.join(""),
		attach: (sink) => {
			live = sink;
		},
	};
}

function devinStreamResponse(pump: DevinPump): Response {
	const encoder = new TextEncoder();
	let heartbeat: ReturnType<typeof setInterval> | undefined;
	let closed = false;
	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			const send = (text: string) => {
				if (closed) return;
				try {
					controller.enqueue(encoder.encode(text));
				} catch {
					closed = true;
				}
			};
			heartbeat = setInterval(() => send(": keepalive\n\n"), STREAM_HEARTBEAT_MS);
			send(pump.buffered());
			pump.attach(send);
			try {
				const message = await pump.completion;
				if (message.stopReason === "error" || message.stopReason === "aborted") {
					send(sse({ error: { message: message.errorMessage ?? "Devin request failed", type: "server_error" } }));
				} else {
					send(sseDone());
				}
			} catch (error) {
				send(sse({ error: { message: error instanceof Error ? error.message : String(error), type: "server_error" } }));
			} finally {
				if (heartbeat) clearInterval(heartbeat);
				closed = true;
				try {
					controller.close();
				} catch {}
			}
		},
		cancel() {
			closed = true;
			if (heartbeat) clearInterval(heartbeat);
		},
	});
	return new Response(stream, { headers: SSE_HEADERS });
}

async function respondWithDevinResult(label: string, request: Request, start: DevinStreamStart, requestedModel: string, streamRequested: boolean): Promise<Response> {
	const pump = streamDevinWithRetry(label, request, start, requestedModel);
	if (!streamRequested) {
		const message = await pump.completion;
		if (message.stopReason === "error" || message.stopReason === "aborted") return devinFailureResponse(message);
		return Response.json(completion(message, requestedModel));
	}
	const first = await Promise.race([pump.completion, Bun.sleep(EARLY_STREAM_AFTER_MS).then(() => STREAM_TIMEOUT)]);
	if (first !== STREAM_TIMEOUT) {
		const message = first as any;
		if (message.stopReason === "error" || message.stopReason === "aborted") return devinFailureResponse(message);
		return new Response(pump.buffered() + sseDone(), { headers: SSE_HEADERS });
	}
	return devinStreamResponse(pump);
}

// DeepSeek V4.1 Flash goes straight to Devin via streamDevin; the 1017 uids
// in DEEPSEEK_DEVIN_UIDS are the real Devin model identifiers. No OpenCode
// pass-through is needed for these ids.
async function handleDevinCompletion(request: Request, body: Record<string, any>, requestedModel: string, modelId: string): Promise<Response> {
	try {
		const converted = toPiMessages(Array.isArray(body.messages) ? body.messages : [], modelId);
		const maxTokens = Number(body.max_completion_tokens ?? body.max_tokens ?? DEVIN_MAX_TOKENS);
		const stop = typeof body.stop === "string" ? [body.stop] : Array.isArray(body.stop) ? body.stop : undefined;
		const devinUid = DEEPSEEK_DEVIN_UIDS[modelId] ?? modelId;
		const context = { systemPrompt: converted.systemPrompt, messages: converted.messages, tools: toPiTools(body.tools) };
		const options = {
			apiKey: readToken(),
			baseUrl: DEVIN_BASE_URL,
			maxTokens: Number.isFinite(maxTokens) ? Math.min(Math.max(1, maxTokens), DEVIN_MAX_TOKENS) : DEVIN_MAX_TOKENS,
			temperature: typeof body.temperature === "number" ? body.temperature : 0.4,
			topP: typeof body.top_p === "number" ? body.top_p : 1,
			stopSequences: stop,
			sessionId: request.headers.get("x-session-id") ?? body.user ?? crypto.randomUUID(),
			chatModelUid: devinUid,
		} as any;
		return respondWithDevinResult(
			modelId,
			request,
			() => streamDevin(modelFor(modelId), context, options),
			requestedModel,
			body.stream !== false,
		);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return Response.json({ error: { message, type: "server_error" } }, { status: 502 });
	}
}

// Optional reroute of Devin DeepSeek IDs to ENGY (same DeepSeek V4.1 Flash weights).
// Enabled only while ENGY_OVERRIDE_FILE exists; it maps Devin model IDs to
// { model, reasoning_effort }. The ENGY key is read from Droid's settings at
// request time so it is never copied anywhere else.
const ENGY_OVERRIDE_FILE = `${process.env.HOME}/.config/devin-bridge/engy-override.json`;
const ENGY_BASE_URL = "https://api.engy.ai/v1";

function engyOverride(modelId: string): { model: string; reasoning_effort?: string } | undefined {
	try {
		const map = JSON.parse(readFileSync(ENGY_OVERRIDE_FILE, "utf8")) as Record<string, { model: string; reasoning_effort?: string }>;
		return map[modelId];
	} catch {
		return undefined;
	}
}

// On this network, the 188.114.96.x/97.x Cloudflare IPs that most resolvers
// return for api.engy.ai time out, while other Cloudflare edge IPs work
// (seen 2026-11-08). Probe candidates and pin the first that answers,
// keeping SNI and Host as api.engy.ai.
const ENGY_FALLBACK_IPS = ["172.67.199.86", "104.21.21.157"];
let engyIp: { ip: string; at: number } | undefined;
async function engyAddress(): Promise<string> {
	if (engyIp && Date.now() - engyIp.at < 10 * 60_000) return engyIp.ip;
	const dig = Bun.spawnSync(["/usr/bin/dig", "+short", "+time=2", "+tries=1", "api.engy.ai"]).stdout.toString()
		.split("\n").map(l => l.trim()).filter(l => /^\d+\.\d+\.\d+\.\d+$/.test(l));
	const candidates = [...new Set([...dig, ...ENGY_FALLBACK_IPS])];
	for (const ip of candidates) {
		try {
			const r = await fetch(`https://${ip}/v1/models`, { headers: { host: "api.engy.ai" }, tls: { serverName: "api.engy.ai" }, signal: AbortSignal.timeout(4000) } as any);
			if (r.status < 500) {
				engyIp = { ip, at: Date.now() };
				return ip;
			}
		} catch {}
	}
	throw new Error(`No reachable api.engy.ai address among ${candidates.join(", ")}`);
}

function engyKey(): string {
	const settings = JSON.parse(readFileSync(`${process.env.HOME}/.factory/settings.json`, "utf8"));
	const entry = (settings.customModels ?? []).find((m: any) => typeof m.baseUrl === "string" && m.baseUrl.startsWith(ENGY_BASE_URL) && m.apiKey);
	if (!entry) throw new Error("No ENGY apiKey found in ~/.factory/settings.json");
	return entry.apiKey;
}

async function handleEngyCompletion(request: Request, body: Record<string, any>, target: { model: string; reasoning_effort?: string }): Promise<Response> {
	const forwarded = { ...body, model: target.model, ...(target.reasoning_effort ? { reasoning_effort: target.reasoning_effort } : {}) };
	const delays = [2000, 5000, 12000];
	for (let attempt = 0; ; attempt++) {
		try {
			const upstream = await fetch(`https://${await engyAddress()}/v1/chat/completions`, {
				method: "POST",
				headers: { host: "api.engy.ai", "content-type": "application/json", authorization: `Bearer ${engyKey()}` },
				tls: { serverName: "api.engy.ai" },
				body: JSON.stringify(forwarded),
				signal: request.signal,
			} as any);
			if (upstream.ok || attempt >= delays.length || ![429, 500, 502, 503, 504].includes(upstream.status)) {
				if (!upstream.ok) console.error(`[${new Date().toISOString()}] engy ${target.model} HTTP ${upstream.status}: ${(await upstream.clone().text()).slice(0, 300)}`);
				// Debug tap: keep the last request and log each stream's tail so mid-stream errors are visible.
				const reqId = `${Date.now()}`;
				try { await Bun.write(`/tmp/bridge-engy-req-${reqId % 4}.json`, JSON.stringify(forwarded)); } catch {}
				const [toClient, toLog] = upstream.body ? upstream.body.tee() : [null, null];
				if (toLog) (async () => {
					const text = await new Response(toLog).text();
					const bad = /"error"|\berror\b/i.test(text.slice(-4000)) || !text.includes("[DONE]");
					console.error(`[${new Date().toISOString()}] engy stream ${reqId % 4} ${text.length}B done=${text.includes("[DONE]")}${bad ? " TAIL=" + JSON.stringify(text.slice(-600)) : ""}`);
				})().catch(e => console.error(`[${new Date().toISOString()}] engy stream ${reqId % 4} read error: ${e}`));
				return new Response(toClient, { status: upstream.status, headers: { "content-type": upstream.headers.get("content-type") ?? "application/json", "cache-control": "no-cache" } });
			}
			console.error(`[${new Date().toISOString()}] engy ${target.model} attempt ${attempt + 1} HTTP ${upstream.status}; retrying`);
		} catch (error) {
			engyIp = undefined;
			if (request.signal.aborted || attempt >= delays.length) {
				const message = error instanceof Error ? error.message : String(error);
				console.error(`[${new Date().toISOString()}] engy ${target.model} failed: ${message}`);
				return Response.json({ error: { message, type: "server_error" } }, { status: 502 });
			}
			console.error(`[${new Date().toISOString()}] engy ${target.model} attempt ${attempt + 1} error: ${error instanceof Error ? error.message : String(error)}; retrying`);
		}
		await Bun.sleep(delays[attempt]);
	}
}

async function handleCompletion(request: Request): Promise<Response> {
	let body: Record<string, any>;
	try {
		body = await request.json() as Record<string, any>;
	} catch {
		return Response.json({ error: { message: "Invalid JSON request", type: "invalid_request_error" } }, { status: 400 });
	}
	const requestedModel = typeof body.model === "string" ? body.model : `${MODEL_PREFIX}/claude-fable-5-1-low`;
	const bareModelId = requestedModel
		.replace(CANONICAL_PREFIX_RE, "")
		.replace(/^devin-fable-5-1-/, "claude-fable-5-1-");
	// Devin only exposes effort-suffixed Haiku/Opus IDs. Keep the old bare ID
	// working for existing clients by defaulting it to medium.
	const modelId = bareModelId === "claude-haiku-5-5"
		? "claude-haiku-5-5-medium"
		: MODEL_ALIASES[bareModelId] ?? bareModelId;
	const engy = engyOverride(modelId);
	if (engy) return handleEngyCompletion(request, body, engy);
	if (modelId in DEEPSEEK_DEVIN_UIDS) return handleDevinCompletion(request, body, requestedModel, modelId);
	if (!MODEL_IDS.includes(modelId as typeof MODEL_IDS[number])) {
		return Response.json({ error: { message: `Unsupported Devin model: ${requestedModel}`, type: "invalid_request_error" } }, { status: 400 });
	}
	try {
		const converted = toPiMessages(Array.isArray(body.messages) ? body.messages : [], modelId);
		const maxTokens = Number(body.max_completion_tokens ?? body.max_tokens ?? DEVIN_MAX_TOKENS);
		const stop = typeof body.stop === "string" ? [body.stop] : Array.isArray(body.stop) ? body.stop : undefined;
		const context = { systemPrompt: converted.systemPrompt, messages: converted.messages, tools: toPiTools(body.tools) };
		const options = {
			apiKey: readToken(),
			baseUrl: DEVIN_BASE_URL,
			maxTokens: Number.isFinite(maxTokens) ? Math.min(Math.max(1, maxTokens), DEVIN_MAX_TOKENS) : DEVIN_MAX_TOKENS,
			temperature: typeof body.temperature === "number" ? body.temperature : 0.4,
			topP: typeof body.top_p === "number" ? body.top_p : 1,
			stopSequences: stop,
			sessionId: request.headers.get("x-session-id") ?? body.user ?? crypto.randomUUID(),
		} as any;
		return respondWithDevinResult(
			modelId,
			request,
			() => streamDevin(modelFor(modelId), context, options),
			requestedModel,
			body.stream !== false,
		);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return Response.json({ error: { message, type: "server_error" } }, { status: 502 });
	}
}

const server = Bun.serve({
	hostname: HOST,
	port: PORT,
	// ENGY max-effort turns can stay silent for long stretches; Bun's 10 s default drops them.
	idleTimeout: 255,
	async fetch(request) {
		const url = new URL(request.url);
		if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,OPTIONS" } });
		if (request.method === "GET" && url.pathname.endsWith("/models")) {
			return Response.json({ object: "list", data: MODEL_IDS.map(model => ({ id: `${MODEL_PREFIX}/${model}`, object: "model", created: 0, owned_by: "devin" })) });
		}
		if (request.method === "POST" && url.pathname.endsWith("/chat/completions")) {
			const t0 = Date.now();
			const res = await handleCompletion(request);
			console.error(`[${new Date().toISOString()}] access ${request.headers.get("content-length") ?? "?"}B -> ${res.status} in ${Date.now() - t0}ms`);
			return res;
		}
		return Response.json({ error: { message: "Not found", type: "invalid_request_error" } }, { status: 404 });
	},
});
console.log(`Devin Droid bridge listening on http://${HOST}:${server.port}/v1`);
