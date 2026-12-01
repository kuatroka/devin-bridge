# Effort routing: why 9Router sits in the path

Status: measured verdict, 2026-12-01. Written so the question "can we use engy
directly and skip 9Router" never needs a third investigation.

## Question

Can Amp talk to engy (or any custom provider) directly and still select
reasoning effort, dropping 9Router from the path?

## Verdict

No. Not because engy lacks effort support, but because Amp gives a Custom URL
connection no channel to carry it. Direct engy from Amp means one fixed effort
level forever. 9Router is the translator that makes per-request effort
selection exist, so it stays in the path for every effort-bearing model.

## Measured facts

Each fact below was tested live on 2026-12-01.

1. **engy does not understand the `(effort)` model-ID suffix.**
   `POST https://api.engy.ai/v1/chat/completions` with model
   `deepseek-v4.1-flash-1017(max)` returns HTTP 404
   `model 'deepseek-v4.1-flash-1017(max)' not found` in 0.5s.
   The parenthesized suffix is a 9Router convention, not an upstream one.

2. **engy does honor `reasoning_effort` in the request body.**
   The bare model ID with `reasoning_effort: "high"` returns reasoning
   output; the same request without the field returns none. Levels per the
   engy docs: `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`,
   or the object form `"reasoning": {"effort": "high"}`.

3. **Amp never sends any effort field to a Custom URL connection.**
   Proven with a capture server behind Tailscale Funnel, registered as a
   Custom URL connection in Amp, probed by a thread running at `max` effort.
   The verbatim request body keys were:
   `max_completion_tokens, messages, model, stream, stream_options,
   temperature, tools, top_p`. No `reasoning_effort`, no `reasoning`
   object, no `output_config`, even though the connection's `/models`
   endpoint advertised `reasoning: true`. Amp's docs confirm the design:
   models Amp does not know run at fixed medium effort, and effort for a
   custom connection is not transmitted in the request body.

4. **9Router is the component that parses the suffix.** Its compiled
   chat-completions route strips a trailing `(level)` off the model ID,
   falls back to `reasoning_effort` / `output_config.effort` /
   `reasoning.effort` body fields, then `thinking.budget_tokens`, and
   re-attaches the effort upstream per provider. It also keeps fallback
   tiers, per-model failure locks, backoff, and per-model usage logs
   (`providerConnections` rows carry `modelLock_*`, `backoffLevel`,
   `rateLimitedUntil`).

5. **The consumers depend on the 9Router path.** `yo-harness-evals` uses
   effort-suffixed engy and devin IDs in `bench/config/models.json`,
   `harnesses/droid.py` targets 9Router on port 20128, and the pstack
   panels dispatch effort-suffixed IDs such as
   `engy/deepseek-v4.1-flash-1017(max)`.

## Consequences

- Effort-suffixed IDs like `engy/deepseek-v4.1-flash-1017(max)` only work
  through 9Router. Any direct connection must use bare upstream IDs and
  accepts whatever default effort the provider applies.
- A direct engy connection is reasonable only for a fixed default-effort
  use case, and even then it saves under 100ms per request against
  multi-minute model runs while losing failover tiers and usage logs.
- The same logic applies to litho, oc, and cx routes: effort selection
  exists because 9Router encodes it, not because the upstreams parse the
  suffix.

## Gotcha that cost a day: Funnel ports

The first capture experiment (2026-11-28) failed silently because it used
Tailscale Funnel on port 10443. Funnel only listens on 443, 8443, and
10000; other ports report "Available on the internet" locally but never
receive public traffic. Port 10000 worked immediately. If a capture or
tunnel experiment times out with a healthy-looking local server, check the
port first.

## Reproducing the probes

engy effort behavior (needs an engy API key):

```
curl -s https://api.engy.ai/v1/chat/completions \
  -H "Authorization: Bearer $ENGY_KEY" -H "Content-Type: application/json" \
  -d '{"model":"deepseek-v4.1-flash-1017","messages":[{"role":"user","content":"Say OK"}],"reasoning_effort":"high","max_tokens":10}'
```

and the same body with `"model":"deepseek-v4.1-flash-1017(max)"` for the 404.

The Amp capture probe is a one-file Bun server that logs request bodies and
answers valid chat completions, exposed with
`tailscale funnel --bg --https=10000 http://127.0.0.1:20145` and registered
as a Custom URL connection via
`amp config model-providers add-router custom-url --api-key-file -`.
A copy of the server lived at `/tmp/amp-capture/capture.ts`; recreate it
from this description if needed, it is intentionally not committed because
it is a probe, not infrastructure.
