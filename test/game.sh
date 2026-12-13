#!/bin/bash
set -eu
root=$(pwd)
input=${1:-"$root/.tmp/export.smskin"}
output=${2:-"$root/.tmp/native.smskin"}
input=$(realpath "$input")
output=$(realpath -m "$output")
test "$input" != "$output"
game=${STARMADE_HOME:-/srv/StarMade}
work=$(mktemp -d "$root/.tmp/game.XXXXXX")
cd "$work"
mkdir -p data/textures/block/Default
cp -r "$game/data/textures/block/Default/64" data/textures/block/Default/
export TMPDIR="$work" LIBGL_ALWAYS_SOFTWARE=1
export JAVA_HOME=${JAVA_HOME:-$(dirname "$(dirname "$(readlink -f "$(command -v java)")")")}
test -f "$JAVA_HOME/lib/libjawt.so" || { echo "JAVA_HOME requires a graphical JDK"; exit 1; }
export LD_LIBRARY_PATH="$JAVA_HOME/lib:$JAVA_HOME/lib/server"
xvfb-run -a "$JAVA_HOME/bin/java" --enable-native-access=ALL-UNNAMED -Djava.library.path="$game/native/linux" -Duser.home="$work" -cp "$game/StarMade.jar:$game/lib/*" "$root/test/GameSkin.java" "$input"
cp native.smskin "$output"
