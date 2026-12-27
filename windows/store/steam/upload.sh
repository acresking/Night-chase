#!/bin/bash
# sends dist/win-unpacked to Steam. Needs steamcmd, a Steamworks account, and the numbers Steamworks gave: bash upload.sh <app id> <depot id> <account>
set -e; [ $# = 3 ] || { sed -n 2p "$0"; exit 1; }; cd "$(dirname "$0")"; A=$1; D=$2; SRC=$PWD/../../dist/win-unpacked; [ -f "$SRC/Night Chase.exe" ] || { echo "run build.sh first"; exit 1; }
rm -rf out; mkdir -p out; cp -r "$SRC" out/content; echo "{ \"steam\": \"$A\" }" > out/content/resources/store.json
cat > out/app.vdf <<V
"AppBuild" { "AppID" "$A" "Desc" "Night Chase" "ContentRoot" "$PWD/out/content" "BuildOutput" "$PWD/out/log" "Depots" { "$D" { "FileMapping" { "LocalPath" "*" "DepotPath" "." "recursive" "1" } } } }
V
steamcmd +login "$3" +run_app_build "$PWD/out/app.vdf" +quit
