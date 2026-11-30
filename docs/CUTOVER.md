# Cutover Record

Status: complete. All live systems use `devin/` as the canonical prefix.

## Completed

- `catalog/devin-models.json` is the source of truth for 30 Devin models and 6 upstream aliases (high/xhigh/max floor).
- The canonical 9Router and Amp prefix is `devin`.
- `harnesses/droid/src/generated-catalog.ts` is generated from the manifest; the bridge imports it.
- The bridge exposes 36 `devin/*` models on `127.0.0.1:20130`.
- The 9Router provider node `Devin bridge` uses prefix `devin`.
- The 9Router `providerConnections` entry `Local Devin bridge` uses prefix `devin`.
- The 9Router `customModels` kv cache has 27 `devin|...` rows and zero `dv|...` rows.
- The Amp `9Router local` connection mapping uses `devin/` targets only.
- The Amp plugins (`9router-modes.ts`) use `devin/` model IDs and `devin-*` mode keys.
- The eval project (`yo-harness-evals`) uses `devin/` model IDs throughout.
- The repository was reorganized into `harnesses/droid/`, `harnesses/amp/`, and `harnesses/pi/` — each harness owns its sources, service files, and install scripts.
- `bun test` passes.
- `bun run check` builds.
- `bun run verify:9router` passes canonical verification.

## What was changed

### 9Router

- `providerNodes` table: `Devin bridge` data `prefix` changed `dv` -> `devin`.
- `providerConnections` table: `Local Devin bridge` `providerSpecificData.prefix` changed `dv` -> `devin`.
- `kv` table (scope `customModels`): 27 keys renamed `dv|...` -> `devin|...`, JSON values updated to `providerAlias: devin` and `name: devin/...`.

Backup: `~/.9router/backups/devin-prefix-20261119/data.sqlite.bak`.

### Amp

- `modelMapping` on connection `e40734b6-e1f5-4581-b860-45a33890fda7` (`9Router local`) updated: all `dv/` targets replaced with `devin/` targets.
- Plugin files installed from `harnesses/amp/plugins/` to `~/.config/amp/plugins/`.

### Eval project

- `scripts/run_smoke.sh`, `scripts/run_matrix.sh`, `harnesses/droid.py`, `harnesses/amp.py`, `README.md`, `PLAN.md` updated to `devin/`.

## Canaries

Run after any restart:

```sh
# Bridge canary
curl -s http://127.0.0.1:20130/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{"model":"devin/claude-haiku-5-5-max","messages":[{"role":"user","content":"Reply OK"}],"max_tokens":64}'

# 9Router canary (requires NINEROUTER_API_KEY)
curl -s http://127.0.0.1:20128/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $NINEROUTER_API_KEY" \
  -d '{"model":"devin/claude-haiku-5-5-max","messages":[{"role":"user","content":"Reply OK"}],"max_tokens":64}'

# Amp canary
amp --mode "Devin Haiku 5.5 max" -x "Reply OK"
```

## Rollback

If a rollback is needed, restore the SQLite backup and restart 9Router:

```sh
cp ~/.9router/backups/devin-prefix-20261119/data.sqlite.bak ~/.9router/db/data.sqlite
launchctl kickstart -k gui/$(id -u)/com.local.9router.server
```

For Amp, restore the plugin backup and revert the connection mapping:

```sh
cp -Rp ~/.9router/backups/devin-prefix-20261119/amp-plugins.bak/* ~/.config/amp/plugins/
```

For the bridge, restore `harnesses/droid/src/droid-bridge.ts` from the backup
and restart:

```sh
cp ~/.9router/backups/devin-prefix-20261119/droid-bridge.ts.bak harnesses/droid/src/droid-bridge.ts
bun run check
launchctl kickstart -k gui/$(id -u)/com.local.devin.droid-bridge
```
