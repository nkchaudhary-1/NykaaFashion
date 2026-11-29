#!/usr/bin/env bash
# Bring one SVG (a logo, an icon) into the asset catalogue as a vector image set.
#
#   ./ios/scripts/import-svg.sh <url-or-file> <name> [original|template]
#
# `original` keeps the SVG's own colours (brand logos); `template` lets SwiftUI tint
# it (single-colour icons). Load with  Image("<name>")  (add .renderingMode as needed).
# <name>: lowercase letters, digits, hyphens, unique across the catalogue.
set -euo pipefail

src="${1:-}"; name="${2:-}"; intent="${3:-original}"
[[ -n "$src" && -n "$name" ]] || { echo "usage: $0 <url-or-file> <name> [original|template]" >&2; exit 2; }
[[ "$name" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "name must be lowercase letters, digits and hyphens: $name" >&2; exit 2; }
[[ "$intent" == "original" || "$intent" == "template" ]] || { echo "intent must be original or template" >&2; exit 2; }

catalog="$(cd "$(dirname "$0")/.." && pwd)/NykaaFashion/Resources/Assets.xcassets"
set_dir="$catalog/$name.imageset"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT

if [[ "$src" =~ ^https?:// ]]; then
  curl -sS -f -L -m 120 -o "$tmp/in.svg" "$src"
else
  cp "$src" "$tmp/in.svg"
fi

# An SVG from outside is data: refuse anything that is not a plain vector drawing.
head -c 400 "$tmp/in.svg" | grep -qiE '<svg|<\?xml' || { echo "not an SVG: $src" >&2; exit 1; }
if grep -qiE '<script|onload=|onclick=|<foreignObject|javascript:' "$tmp/in.svg"; then
  echo "refusing an SVG that contains script or foreignObject: $src" >&2; exit 1
fi

mkdir -p "$set_dir"
cp "$tmp/in.svg" "$set_dir/$name.svg"
cat > "$set_dir/Contents.json" <<JSON
{
  "images" : [
    { "filename" : "$name.svg", "idiom" : "universal" }
  ],
  "info" : { "author" : "xcode", "version" : 1 },
  "properties" : {
    "preserves-vector-representation" : true,
    "template-rendering-intent" : "$intent"
  }
}
JSON
echo "$name.imageset  ($intent, $(wc -c < "$set_dir/$name.svg") bytes)"
