# Amp Plugins

This directory is the source of truth for the local Amp plugins. The live Amp load path remains:

```text
~/.config/amp/plugins
```

Do not edit the live copies by hand after consolidation. Edit the sources here, run the tests, then use `install.sh` as a deliberate cutover step.

## Model naming

The Devin model chain has three names, all defined in `catalog/devin-models.json`:

| Layer | Example | Owner |
| --- | --- | --- |
| Devin upstream | `claude-haiku-5-5-max` | bridge |
| 9Router route | `devin/claude-haiku-5-5-max` | bridge + 9Router prefix `devin` |
| Amp model | `devin/haiku-5-5-max` | Amp connection mapping |

The Haiku and Opus `haiku-5-5-*` / `opus-5-5-*` upstream aliases exist because Amp refuses Claude-named IDs through a custom OpenAI-compatible connection. They are explicit aliases, not a second model.

`connection-model-mapping.txt` is the desired Amp `9Router local` connection mapping. It uses `devin/` targets only. Apply it through Amp connection settings. The repo cannot write that web-only state directly.

## Scope

- `9router-modes.ts` contains the Devin and non-Devin agent modes. The Devin `devin/*` IDs are validated against the manifest.
- `engy-deepseek.ts` and `lithosai-deepseek.ts` are separate providers. They are not part of the Devin manifest.
- `orca-agent-status.ts` is status UX, not model naming.
- No other coding harness needs these plugins. Droid and other clients use 9Router directly.

## Install

After tests pass:

```sh
./install.sh
```

Set `AMP_PLUGIN_DIR` to install somewhere else. The script copies the `.ts` files to the live directory; it does not touch Amp connection settings.
