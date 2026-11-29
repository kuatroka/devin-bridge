# Architecture: Devin bridge and harness integrations

## Goal

Serve Devin-hosted models to coding harnesses through a local OpenAI-compatible
bridge, a 9Router provider node, and per-harness plugins — with `catalog/` as
the single source of truth for model names.

## Layout

```
catalog/devin-models.json           canonical upstream, 9Router, and Amp names
harnesses/
  droid/
    src/droid-bridge.ts             HTTP server, request/response mapping
    src/provider.ts                 Devin Connect/protobuf streaming client
    src/devin-proto.ts              Devin protobuf message definitions
    src/protobuf.ts                 Minimal protobuf codec
    src/generated-catalog.ts        generated model IDs, aliases, DeepSeek UIDs
    bin/devin-bridge                CLI shim
    launchd/                        macOS launchd service definition
  amp/
    plugins/                        Amp plugin sources (agent modes)
    connection-model-mapping.txt    desired Amp connection mapping
    install.sh                      copies plugins to ~/.config/amp/plugins
  pi/
    index.ts                        Pi agent extension registration
    read-token.py                   token helper for Pi
9router/
  provider.json                     non-secret 9Router provider declaration
  verify.ts                         read-only bridge/9Router/provider verifier
scripts/generate-catalog.ts         generates harnesses/droid/src/generated-catalog.ts
tests/                              Bun catalog, plugin, and provider tests
docs/
  CUTOVER.md                        live cutover record
  plans/PLAN.md                     this file
```

## Naming

| Layer | Example | Rule |
|-------|---------|------|
| Devin upstream | `claude-haiku-5-5-max` | Canonical `id` in the catalog |
| 9Router route | `devin/claude-haiku-5-5-max` | `devin/` + `id` |
| Amp model | `devin/haiku-5-5-max` | Explicit `amp_id`, mapped to `router_id` |

The `haiku-5-5-*` and `opus-5-5-*` upstream aliases exist because Amp refuses
Claude-named IDs through a custom OpenAI-compatible connection.

## Contracts

| Contract | Value |
| -------- | ----- |
| Listen address | `127.0.0.1:20130` |
| OpenAI endpoints | `GET /v1/models`, `POST /v1/chat/completions` |
| Model prefix | `devin/` everywhere |
| Devin credentials | `~/.local/share/devin/credentials.toml` |
| Devin API base | `https://server.codeium.com` |
| 9Router provider node | openai-compatible, prefix `devin`, base URL `http://127.0.0.1:20130/v1` |
| launchd label | `com.local.devin.droid-bridge` |
| Log file | `/tmp/devin-droid-bridge.log` |

## Adding a model

1. Add an entry to `catalog/devin-models.json`.
2. Run `bun run generate` to regenerate `harnesses/droid/src/generated-catalog.ts`.
3. Add the Amp mode in `harnesses/amp/plugins/9router-modes.ts` if Amp should expose it.
4. Add the `devin/* -> devin/*` line to `harnesses/amp/connection-model-mapping.txt`.
5. Run `bun test` and `bun run verify:9router`.
6. Install the Amp plugins via `harnesses/amp/install.sh` and restart the bridge.

The 9Router provider node does not change — it discovers models from the
bridge's `GET /v1/models`.

## Verification

```sh
bun test                          # unit tests
bun run check                     # build check
bun run verify:9router            # bridge + 9Router + provider node
curl -s 127.0.0.1:20130/v1/models | jq '.data[].id'   # bridge model list
curl -s 127.0.0.1:20128/v1/models | jq '.data[].id'   # 9Router model list
```
