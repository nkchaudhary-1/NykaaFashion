#!/usr/bin/env bash
# Square audit (brief §13.1): the build FAILS if app code draws anything rounded.
# Zero corner radius on everything — cards, buttons, chips, inputs, images, banners,
# nav, sheets, avatars. Use Rectangle() / .clipShape(Rectangle()) only.
#
#   ./ios/scripts/square_audit.sh        # exit 1 and list offenders
#
# A line may opt out with a trailing  // square-audit:allow <reason>  (for a native
# radio/checkbox glyph, say). Comment-only lines are ignored.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)/NykaaFashion"
pattern='RoundedRectangle|Capsule\(|UnevenRoundedRectangle|\.cornerRadius\(|Circle\(\)|\.clipShape\((Circle|Capsule|Rounded)|buttonBorderShape\(\.(capsule|circle|roundedRectangle)|\.buttonStyle\(\.(glass|bordered)|glassEffect|presentationCornerRadius\([1-9]'

hits="$(grep -rnE --include='*.swift' "$pattern" "$root" \
  | grep -vE '^[^:]+:[0-9]+:[[:space:]]*//' \
  | grep -v 'square-audit:allow' || true)"

if [[ -n "$hits" ]]; then
  echo "SQUARE AUDIT FAILED — rounded geometry in app code:" >&2
  echo "$hits" >&2
  exit 1
fi
echo "square audit passed ($(grep -rlE --include='*.swift' 'struct .*: View' "$root" | wc -l | tr -d ' ') view files scanned)"
