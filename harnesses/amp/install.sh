#!/usr/bin/env sh
set -eu

SRC_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/plugins" && pwd)
DEST_DIR="${AMP_PLUGIN_DIR:-$HOME/.config/amp/plugins}"

mkdir -p "$DEST_DIR"

for file in "$SRC_DIR"/*.ts; do
	base=$(basename "$file")
	cp "$file" "$DEST_DIR/$base"
	echo "installed $base"
done

echo "Amp plugins installed into $DEST_DIR"
