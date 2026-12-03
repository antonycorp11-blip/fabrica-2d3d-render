#!/bin/zsh
set -e
ROOT="/Users/aquillesantony/Desktop/Videos "
R="$ROOT/_cloud_render_repo"
mkdir -p "$R/engine" "$R/02_biblioteca"
cp "$ROOT/engine/render.mjs" "$ROOT/engine/stage.html" "$R/engine/"
rsync -a --delete --exclude='wavs/' --exclude='*.wav' --exclude='*.mp3' "$ROOT/02_biblioteca/" "$R/02_biblioteca/"
echo "[SYNC OK] Motor v3 + 29 dioramas prontos em $R"
