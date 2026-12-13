#!/usr/bin/env bash
set -euo pipefail
: "${STARMADE_DIR:?Missing game installation}"
root=$PWD
(cd .tmp/packages && sha256sum -c SHA256SUMS)
for archive in "$root"/.tmp/packages/*.tgz; do
  work=$(mktemp -d "$root/.tmp/consumer.XXXXXX")
  (
    cd "$work"
    echo '{"private":true}' >package.json
    npm install --ignore-scripts --no-fund --no-audit "$archive"
    npm audit --omit=dev
    node_modules/.bin/starmade-skincreator "$STARMADE_DIR" dist
    test -s dist/assets/PlayerMdl.scene
    test -s dist/assets/AccHelmet.mesh.xml
    test -s dist/worker.js
    if grep -qE '__LOCAL_(FILES|HASH)__|__SKINCREATOR_LOCAL_ROOMS__' dist/{app,worker}.js; then exit 1; fi
    node "$root/test/offline.js"
  )
done
