# devin-bridge

A local, OpenAI-compatible HTTP bridge to the Devin (Cognition) agent API. It
lets any OpenAI Chat Completions client use Devin-hosted models by exposing
`GET /v1/models` and `POST /v1/chat/completions` on `127.0.0.1:20130`.

The bridge reads the existing Devin CLI credentials and speaks Devin's
Connect/protobuf protocol directly; it does not shell out to the `devin` CLI.

## Endpoints

| Method | Path                 | Purpose                          |
| ------ | -------------------- | -------------------------------- |
| GET    | `/v1/models`         | List the bare model IDs this bridge serves |
| POST   | `/v1/chat/completions` | Chat Completions (streaming or `stream: false`) |

The bridge returns bare IDs such as `swe-2-1-max`. 9Router's provider node
adds the `devin/` prefix, so clients call `devin/swe-2-1-max`. The bridge
also accepts the prefixed form and strips it before routing.

## Models

| Family | IDs | Upstream |
| ------ | --- | -------- |
| Fable 5.1 | `claude-fable-5-1-{high,xhigh,max}` | `claude-fable-5-1-*` |
| Haiku 5.5 | `claude-haiku-5-5-{high,xhigh,max}` | `claude-haiku-5-5-*` |
| Haiku 5.5 alias | `haiku-5-5-{high,xhigh,max}` | same upstream as above |
| Opus 5.5 | `claude-opus-5-5-{high,xhigh,max}` | `claude-opus-5-5-*` |
| Opus 5.5 alias | `opus-5-5-{high,xhigh,max}` | same upstream as above |
| SWE-2 | `swe-2-{high,max}` | `swe-2-*` |
| SWE-2.1 | `swe-2-1-{high,xhigh,max}` | same |
| SWE-2 Flash | `swe-2-flash-{high,max}` | same |
| Gemini 4 Carbon | `gemini-4-carbon-{high}` | same |
| Gemini 4 Hydrogen | `gemini-4-hydrogen-{high,xhigh}` | same |
| Gemini 4 Neon | `gemini-4-neon-{high,xhigh}` | same |
| GPT-6.2 Sol | `gpt-6-2-sol-{high,xhigh,max}` | same |
| GPT-6.2 Astra | `gpt-6-2-astra-{high,xhigh,max}` | same |
| DeepSeek V4.1 Flash | `deepseek-v4.1-flash`, `-high`, `-max` | `deepseek-v4-1-flash-1017-*` |

The catalog serves the high/xhigh/max effort floor. Low, medium and none
variants were retired so every harness sees the same ladder.

The `haiku-5-5-*` and `opus-5-5-*` aliases exist because some clients (Amp)
refuse to route Claude-named model IDs through a custom OpenAI-compatible
endpoint. They select the same upstream model as the corresponding
`claude-*` IDs.

GPT-6.2 Sol and GPT-6.2 Astra are restricted to Devin Local clients. The
bridge identifies as the Devin client for `gpt-6-2-sol-*` and
`gpt-6-2-astra-*` requests; Devin rejects Windsurf-identified requests for
those models with `permission_denied`.

The bridge forwards the requested ID as Devin's `chatModelUid`. To add a model,
edit `catalog/devin-models.json` and run `bun run generate`. The generated
`harnesses/droid/src/generated-catalog.ts` is the bridge's model list and must
not be edited by hand.

## Consolidated model supply chain

This repository owns the pieces that make Devin models available to coding
harnesses:

| Piece | Location | Responsibility |
| --- | --- | --- |
| Model catalog | `catalog/devin-models.json` | Canonical upstream, 9Router, and Amp names |
| Devin bridge | `harnesses/droid/` | Exposes `devin/*` models and calls Devin |
| Amp plugins | `harnesses/amp/` | Amp agent modes and desired connection mapping |
| 9Router provider | `9router/` | Declares and verifies the provider node |
| Pi integration | `harnesses/pi/` | Optional Pi agent extension |

The catalog is the source of truth. A Devin model has three names:

| Layer | Example | Rule |
| --- | --- | --- |
| Devin upstream | `claude-haiku-5-5-max` | Canonical `id` |
| 9Router route | `devin/claude-haiku-5-5-max` | `devin/` + `id` |
| Amp model | `devin/haiku-5-5-max` | Explicit `amp_id`, mapped to `router_id` |

The `haiku-5-5-*` and `opus-5-5-*` upstream aliases exist because Amp refuses
Claude-named IDs through a custom OpenAI-compatible connection. They are
explicit aliases in the catalog, not a second model.

### Add a model

1. Add an entry to `catalog/devin-models.json`.
2. Run `bun run generate` to regenerate `harnesses/droid/src/generated-catalog.ts`.
3. Add the Amp mode if Amp should expose it.
4. Add the `devin/* -> devin/*` line to
   `harnesses/amp/connection-model-mapping.txt` (or the explicit alias target).
5. Run `bun test` and `bun run verify:9router`.
6. Install the Amp plugins and reload the bridge only as a reviewed cutover.

The 9Router provider node is one-time configuration. Adding a model does not
require a new provider entry; 9Router discovers the model from the bridge's
`GET /v1/models`.

Effort selection exists only because 9Router encodes it. Amp never sends an
effort field to a Custom URL connection and engy does not parse the
`(effort)` model-ID suffix, so bypassing 9Router loses per-request effort.
The measured verdict is in [docs/effort-routing.md](docs/effort-routing.md).

## Configuration

| Setting | Default | Where |
| ------- | ------- | ----- |
| Listen host/port | `127.0.0.1:20130` | `HOST`, `PORT` |
| Devin credentials | `~/.local/share/devin/credentials.toml` | `CREDENTIALS_PATH` |
| Devin API base | `https://server.codeium.com` | `DEVIN_BASE_URL` |
| Early-stream threshold | `20000` ms | `DEVIN_EARLY_STREAM_MS` |
| SSE keepalive interval | `10000` ms | `DEVIN_STREAM_HEARTBEAT_MS` |

The credentials file must contain `windsurf_api_key`. Run `devin auth login`
if it is missing or expired.

## Long-running turns

Bun's `Bun.serve` has a maximum `idleTimeout` of 255 seconds. The bridge waits
up to 20 seconds for a complete Devin response so fast turns keep the normal
buffered response and a real HTTP 502 on failure. If the response is still
pending after 20 seconds, it switches to SSE and emits a `: keepalive` comment
every 10 seconds until the result arrives. This keeps the local proxy, public
tunnel, 9Router, and Amp from dropping a silent turn.

The two timings can be overridden with `DEVIN_EARLY_STREAM_MS` and
`DEVIN_STREAM_HEARTBEAT_MS` for local validation. Setting the threshold to `0`
forces every streaming request through the early-stream path.

## Run

```sh
bun install
bun run start
```

Or install the CLI shim:

```sh
bun link
devin-bridge
```

## Run as a macOS service

`harnesses/droid/launchd/com.local.devin.droid-bridge.plist` runs the bridge at
login and restarts it if it exits. Copy it to `~/Library/LaunchAgents/` and
load it:

```sh
cp harnesses/droid/launchd/com.local.devin.droid-bridge.plist ~/Library/LaunchAgents/
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.local.devin.droid-bridge.plist
launchctl kickstart -k gui/$(id -u)/com.local.devin.droid-bridge
```

Logs go to `/tmp/devin-droid-bridge.log`.

## Verify

```sh
bun test
bun run verify:9router
curl -s http://127.0.0.1:20130/v1/models | jq -r '.data[].id'
curl -s http://127.0.0.1:20130/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{"model":"devin/claude-haiku-5-5-max","messages":[{"role":"user","content":"ping"}],"max_tokens":16}'
```

## Layout

```
catalog/devin-models.json           canonical upstream, 9Router, and Amp names
harnesses/
  droid/
    src/droid-bridge.ts             HTTP server, request/response mapping
    src/generated-catalog.ts        generated model IDs, aliases, DeepSeek UIDs
    src/provider.ts                 Devin Connect/protobuf streaming client
    src/devin-proto.ts              Devin protobuf message definitions
    src/protobuf.ts                 Minimal protobuf codec
    bin/devin-bridge                CLI shim
    launchd/                        macOS launchd service definition
  amp/
    plugins/                        Amp plugin sources
    connection-model-mapping.txt    desired Amp connection mapping
    install.sh                      copies plugins to ~/.config/amp/plugins
  pi/                               Pi agent extension
9router/
  provider.json                     non-secret 9Router provider declaration
  verify.ts                         read-only bridge/9Router/provider verifier
scripts/generate-catalog.ts         generates harnesses/droid/src/generated-catalog.ts
tests/                              Bun catalog, plugin, and provider tests
docs/                               cutover record and plans
```

## Pi integration (optional)

`harnesses/pi/index.ts` registers the Devin provider inside the Pi agent.
It is kept here for reference; the bridge itself does not depend on Pi beyond
the published `@earendil-works/pi-ai` types and event-stream helper.
