#!/usr/bin/env bash
# Build the editor with the precise local SDK revisions used by rc.3 and 1.0.0.
set -euo pipefail
root=$PWD
mkdir -p .tmp
work=$(mktemp -d "$root/.tmp/reproduce.XXXXXXXX")
echo "Build directory: $work"
mkdir "$work/node_modules"
cp -R src public packaging package.json build.js blueprints.js buffer.js locations.js "$work/"
for dep in node_modules/*; do
  case ${dep##*/} in
    starmade-3d|starmade-decoder|three-ogremax-loader) continue ;;
  esac
  ln -s "$root/$dep" "$work/$dep"
done

function extract_library() {
  local name=$1 revision=$2
  shift 2
  local source="$root/node_modules/$name" dest="$work/$name"
  mkdir "$dest"
  ln -s "$dest" "$work/node_modules/$name"
  git -C "$source" archive "$revision" package.json LICENSE src "$@" | tar -xf - -C "$dest"
  if [[ $name == three-ogremax-loader ]]; then return; fi
  local config=tsconfig.json
  if [[ $name == starmade-3d ]]; then config=tsconfig.build.json; fi
  mkdir "$dest/node_modules"
  for dep in "$source"/node_modules/*; do
    if [[ ${dep##*/} != starmade-decoder ]]; then
      # Declaration generation needs locally resolvable type names (TS2742).
      if [[ ${dep##*/} == @types ]]; then
        cp -R "$dep" "$dest/node_modules/"
      else
        ln -s "$dep" "$dest/node_modules/"
      fi
    fi
  done
  node "$source/node_modules/typescript/bin/tsc" -p "$dest/$config"
}
extract_library starmade-decoder 969aff69732b0b1c003b2ed5ce828e12cc772989 tsconfig.json
extract_library starmade-3d cf572ca8800c483b772b758f10e754fb38941815 tsconfig.json tsconfig.build.json
extract_library three-ogremax-loader 5f538b638090e1c2ab4158541ebc0c652a40763d OgreMaxLoader.js
(cd "$work" && node build.js)
python3 test/release.py "$work/dist"
