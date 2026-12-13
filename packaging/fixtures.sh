#!/usr/bin/env bash
# Extract only the resources needed by the tests. Never publish this directory.
set -euo pipefail
: "${STARMADE_DIR:?Missing temp directory}"
file=${1:-"$RUNNER_TEMP/starmade.zip"}
if [[ ! -f "$file" ]]; then
  curl -fsSL --retry 3 https://files.star-made.org/build/starmade-build_20260628_193724.zip -o "$file"
fi
echo "2bb17bc9c83698a5a0704383105368dab2c998f35699f2277018643781656f4d  $file" | sha256sum -c -
unzip -qn "$file" 'data/models/character/*' 'data/config/BlockConfig.xml' 'data/config/BlockTypes.properties' \
  'data/textures/block/Default/64/t00?.png' 'blueprints-default/Isanth Type-PNR-25-B/DATA/*.smd3' \
  'blueprints-stations/shop/Trade Outpost/DATA/*.smd3' -d "$STARMADE_DIR"
