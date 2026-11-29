# 9Router Devin Provider

This directory owns the **non-secret declaration** of the 9Router provider node for the Devin bridge.

The canonical provider is one node, not a per-model list:

- Name: `Devin bridge`
- API type: `chat`
- Base URL: `http://127.0.0.1:20130/v1`
- Prefix: `devin`
- Authentication: API key stored by 9Router in `providerConnections`, never in this repo
- Model discovery: `GET http://127.0.0.1:20130/v1/models`

The `devin/*` model list is discovered from the bridge. Adding a Devin model does not require a new 9Router provider entry; it requires the bridge to expose the model and the model manifest to declare it.

## Verify

The verifier is read-only. It:

## Verify

The verifier is read-only. It:

1. Fetches the bridge's `/v1/models` and checks every declared canonical `devin/*` model and alias.
2. Fetches 9Router's `/v1/models` and checks the live prefix route is canonical `devin/*`.
3. Reads `~/.9router/db/data.sqlite` read-only and compares the non-secret `providerNodes` fields (`apiType`, `baseUrl`, `prefix`).

It does not read or print the API key, write SQLite, change routes, or call inference.
