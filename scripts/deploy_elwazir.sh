#!/usr/bin/env bash
# Build the PWA for the root path and deploy it to https://aqeedah.elwazir.org
set -euo pipefail
cd "$(dirname "$0")/.."

SLUG=aqeedah
REMOTE=ssh.elwazir.org
DEST=/mnt/ZFS/elwazir-apps/www/$SLUG/

cd aqeedah-app
[ -d node_modules ] || npm install --legacy-peer-deps --no-save
rm -rf dist
BASE_PATH=/ NODE_OPTIONS="--max-old-space-size=8192" npx expo export -p web

# Same post-processing as the GitHub Pages workflow, with root-relative paths.
html=dist/index.html
sed -i.bak 's/<html lang="en">/<html lang="ar" dir="rtl">/' "$html"
sed -i.bak 's/<style id="expo-reset">/<style id="expo-reset">html, body, #root { direction: rtl !important; text-align: right !important; }/' "$html"
sed -i.bak 's#<title>.*</title>#<title>دروس في العقيدة والتوحيد</title>#' "$html"
sed -i.bak 's#</head>#<meta name="theme-color" content="\#FFFFFF" /><meta name="apple-mobile-web-app-capable" content="yes" /><meta name="apple-mobile-web-app-status-bar-style" content="default" /><link rel="manifest" href="/manifest.json" /><link rel="apple-touch-icon" href="/icons/icon-192.png" /></head>#' "$html"
rm -f "$html.bak"
cp -r public/. dist/
grep -q 'dir="rtl"' "$html" || { echo 'RTL patch did not apply' >&2; exit 1; }

OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT
rsync -a --exclude='.*' --exclude='*.map' --exclude='*.env' --exclude='*.pem' --exclude='*.key' dist/ "$OUT/"
[ -f "$OUT/index.html" ] || { echo "index.html missing, refusing to deploy" >&2; exit 1; }

# mktemp is 0700 and macOS rsync has no --chmod: make everything world-readable for Caddy.
chmod -R u=rwX,go=rX "$OUT"
# Refuse symlinks: they could point outside the staged tree once on the server.
links=$(find "$OUT" -type l)
[ -z "$links" ] || { echo "symlinks in staged output; refusing to deploy:" >&2; echo "$links" >&2; exit 1; }

ssh "$REMOTE" "mkdir -p '$DEST'"
rsync -az --safe-links --delete-excluded --delete -e ssh "$OUT/" "$REMOTE:$DEST"
echo "Deployed to https://$SLUG.elwazir.org/"
