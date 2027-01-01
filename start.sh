#!/usr/bin/env sh
# BintangOverlay MLBB — launcher untuk macOS / Linux.
# Butuh Node.js 22.15+ (protokol MLBB memakai zstd dari node:zlib).
set -e
cd "$(dirname "$0")"

NODE_BIN="${NODE_BIN:-node}"
if [ -x "./runtime/node" ]; then
  NODE_BIN="./runtime/node"
fi

if ! command -v "$NODE_BIN" >/dev/null 2>&1; then
  echo "Node.js 22.15+ tidak ditemukan. Pasang dari https://nodejs.org lalu jalankan ulang." >&2
  exit 1
fi

exec "$NODE_BIN" server.mjs --open
