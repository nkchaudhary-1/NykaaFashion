#!/usr/bin/env bash
# Bring one photo into the app: download (or copy), cap the width, convert, and
# write it to NykaaFashion/Resources/Photos/<name>.jpg (or .png when it has transparency).
#
#   ./ios/scripts/import-photo.sh <url-or-file> <name> [max-width=1200]
#
# <name> is the bundle file name and must be unique across the project (resources
# are flattened into the app bundle root): use a widget prefix, lowercase, hyphens —
# e.g. nf-flash-1, nf-luxe-hero. Load it in SwiftUI with  Photo("nf-flash-1", …).
#
# The Figma asset URLs from get_design_context expire after ~7 days and are short-lived
# secrets: import them right away and never commit the URL.
set -euo pipefail

src="${1:-}"; name="${2:-}"; maxw="${3:-1200}"
[[ -n "$src" && -n "$name" ]] || { echo "usage: $0 <url-or-file> <name> [max-width]" >&2; exit 2; }
[[ "$name" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "name must be lowercase letters, digits and hyphens: $name" >&2; exit 2; }
[[ "$maxw" =~ ^[0-9]+$ ]] || { echo "max-width must be a number: $maxw" >&2; exit 2; }

dest_dir="$(cd "$(dirname "$0")/.." && pwd)/NykaaFashion/Resources/Photos"
mkdir -p "$dest_dir"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT

if [[ "$src" =~ ^https?:// ]]; then
  curl -sS -f -L -m 120 -o "$tmp/in" "$src"
else
  cp "$src" "$tmp/in"
fi

pix="$(ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt -of csv=p=0 "$tmp/in")"
case "$pix" in
  rgba|bgra|argb|abgr|ya8|ya16*|gbrap*|yuva*) ext="png" ;;
  *) ext="jpg" ;;
esac

out="$dest_dir/$name.$ext"
rm -f "$dest_dir/$name.jpg" "$dest_dir/$name.png"
scale="scale='min($maxw,iw)':-2"
if [[ "$ext" == "jpg" ]]; then
  ffmpeg -v error -y -i "$tmp/in" -vf "$scale" -q:v 4 -frames:v 1 "$out"
else
  ffmpeg -v error -y -i "$tmp/in" -vf "$scale" -frames:v 1 "$out"
fi

dims="$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$out")"
echo "$name.$ext  ${dims}  $(du -k "$out" | cut -f1) KB"
