# Serving layer

The public entry point for the 9Router routes. Amp reaches the local 9Router through these pieces; nothing else in this repo does.

| File | Live location | Purpose |
|---|---|---|
| `v1-public-proxy.ts` | `~/.9router/v1-public-proxy.ts` | forwards only the `/v1` routes to 9Router on 20128, requires the gateway token, forwards an allowlist of headers |
| `public-tunnel.sh` | `~/.9router/public-tunnel.sh` | keeps a localtunnel to the proxy on 20131 alive on a fixed subdomain |
| `TAILSCALE-CUTOVER-20261119.md` | `~/.9router/` | the cutover record for the Tailscale Funnel endpoint |

The launchd jobs that run these live in `~/Library/LaunchAgents/` (`com.local.9router.v1-proxy`, `com.local.9router.public-tunnel`). They are not tracked here because they contain absolute paths for this machine; recreate them from the record if the machine changes.

## Install

```sh
sh install.sh
```

`NINEROUTER_HOME` overrides the destination, which defaults to `~/.9router`.

## Security boundary

The proxy exposes `/v1` only. Every request needs `X-9Router-Gateway-Token`; the token is read from `~/.9router/amp-gateway-token` and never forwarded upstream. The dashboard and admin routes on 20128 stay local.
