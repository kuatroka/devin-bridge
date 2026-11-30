#!/usr/bin/env sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
DEST="${NINEROUTER_HOME:-$HOME/.9router}"

mkdir -p "$DEST"
cp "$ROOT/v1-public-proxy.ts" "$DEST/v1-public-proxy.ts"
cp "$ROOT/public-tunnel.sh" "$DEST/public-tunnel.sh"
cp "$ROOT/TAILSCALE-CUTOVER-20261119.md" "$DEST/TAILSCALE-CUTOVER-20261119.md"

echo "installed serving layer into $DEST"
echo "restart the launchd jobs to pick up changes:"
echo "  launchctl kickstart -k gui/$(id -u)/com.local.9router.v1-proxy"
echo "  launchctl kickstart -k gui/$(id -u)/com.local.9router.public-tunnel"
