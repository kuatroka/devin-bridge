# Tailscale cutover, 2026-11-19

## Live state

- Public Amp endpoint: `https://yo-macbooks-macbook-pro.tail6985b5.ts.net/v1`
- Tailscale Funnel: `443 -> 127.0.0.1:20131`
- Existing tailnet-only Serve: `8443 -> 127.0.0.1:20128` (unchanged, not public)
- Proxy: `/Users/yo_macbook/.9router/v1-public-proxy.ts`
- Proxy launchd: `com.local.9router.v1-proxy` (running)
- Token file: `/Users/yo_macbook/.9router/amp-gateway-token` (mode 600)
- Amp connection: `9Router local`, id `e40734b6-e1f5-4581-b860-45a33890fda7`, priority 3
- Amp header: `X-9Router-Gateway-Token` (stored as a secret; never printed)
- Model mapping and 28 model metadata overlays are unchanged from the snapshot.
- The `ENGY direct` connection was removed on 2026-11-19. Its snapshot is
  `/Users/yo_macbook/.9router/amp-engy-direct-before-20261119.json`. The plain
  `engy/deepseek-v4.1-flash-1017` model is now unmapped; the four effort variants remain on 9Router.

## Security boundary

- The public edge reaches only the v1 proxy on 20131.
- The proxy requires the gateway token on every request.
- Only these paths are routed upstream:
  - `/v1/chat/completions`
  - `/v1/messages`
  - `/v1/responses`
  - `/v1/models`
- Everything else returns 404, including `/`, `/dashboard`, and unlisted `/v1` paths.
- Only an allowlist of headers is forwarded. The gateway token is not forwarded upstream.
- Public port 20128 is unreachable.
- The gateway token was checked against the proxy log and is not present.

## Canaries

- `engy/deepseek-v4.1-flash-1017(max)`: 13 s, exit 0, `OK`.
  - 9Router log: `THINK:max`, `ACC:ENGY direct`, `200`.
- `devin/swe-2-flash-max`: 10 s, exit 0, `OK`.
  - 9Router log: `ACC:Local Devin bridge`, `200`.
- Both requests correlated through the proxy with `x-amp-thread-id`.

## Amp timeout probe

A temporary custom connection and temporary Funnel on port 10000 delayed response headers and then returned a valid SSE completion.

- 12 s delay: Amp waited, completed, printed `OK`, exit 0.
- 30 s delay: Amp waited, completed, printed `OK`, exit 0.

Conclusion: Amp does not impose a hard 10 s provider budget on this custom connection. The earlier 10 s failures were consistent with the dead ingress and Amp's retry schedule, not a fixed 10 s model timeout. The proxy's Bun `idleTimeout` is 255 s, and 9Router's `FETCH_CONNECT_TIMEOUT_MS` is 360000 ms.

The temporary test connection and Funnel on 10000 were removed after the probe. The probe source remains at `/Users/yo_macbook/.9router/amp-timeout-test-server.ts` and is not running.

## Retired localtunnel

`com.local.9router.public-tunnel` was booted out and disabled. The plist and script remain for reference, but the service is disabled and no localtunnel process is running.

The old connection snapshot is at:

`/Users/yo_macbook/.9router/amp-9router-connection-before-20261119.json`

The old localtunnel URL in that snapshot is dead, so restoring it is not a working rollback.

## Rollback

1. Remove the public route without touching local services:

   `tailscale funnel --https=443 off`

2. Keep local Harbor/Droid on `127.0.0.1:20128`; it is independent of the public edge.
3. Use direct native providers for models Amp supports natively.
4. For Devin or Engy max, there is no working fallback until 9Router is reachable. The old localtunnel path is not usable.
5. To revert the proxy code only, restore `v1-public-proxy.ts.bak-20261119` and restart `com.local.9router.v1-proxy`. This removes token auth and should only be done deliberately.
6. To re-enable the retired localtunnel service (not recommended):

   `launchctl enable gui/501/com.local.9router.public-tunnel`

   `launchctl bootstrap gui/501 /Users/yo_macbook/Library/LaunchAgents/com.local.9router.public-tunnel.plist`

## Remaining caveats

- Tailscale Funnel is beta and has non-configurable bandwidth limits.
- Tailscale Funnel does not provide Amp egress IP allowlisting. The gateway token is the only application-layer gate on the public route.
- The MacBook remains a single point of failure. A stable hostname does not make the host always available.
- 9Router itself is still unauthenticated on `127.0.0.1:20128`; `REQUIRE_API_KEY` is not set in `com.local.9router.server`. The public Funnel route is token-gated, but local processes and the tailnet-only 8443 Serve can reach the gateway without API auth. Enabling 9Router API auth would require injecting a key at the proxy and updating local Harbor/Droid clients.
- The proxy caps request bodies at 64 MB but does not implement a request rate limit.
- The tailnet-only Serve on 8443 still points at 20128, which serves the 9Router dashboard to tailnet devices. It is not public, but it is a broader surface than the Funnel route. Check the dashboard password and Tailscale ACLs.
- The July 2026 third-party 9Router audit was not re-verified against 0.5.119. The public route is limited to the v1 proxy and token auth, but the gateway still holds provider credentials.
