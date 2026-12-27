#!/bin/bash
# sends dist/win-unpacked to Epic with BuildPatchTool. The five values come from the Epic Developer Portal; the secret is read from EPIC_CLIENT_SECRET and never written down.
# bash upload.sh <path to BuildPatchTool> <organization id> <product id> <artifact id> <client id>
set -e; [ $# = 5 ] && [ -n "$EPIC_CLIENT_SECRET" ] || { sed -n 2,3p "$0"; exit 1; }; cd "$(dirname "$0")"; SRC=$PWD/../../dist/win-unpacked; [ -f "$SRC/Night Chase.exe" ] || { echo "run build.sh first"; exit 1; }
V=$(node -p "require('../../package.json').version"); mkdir -p out/cloud; R="$SRC/resources/store.json"; cp "$R" out/store.json; trap 'cp out/store.json "$R"' EXIT; echo '{ "steam": "", "store": "epic" }' > "$R" # the shop updates the game, not the game itself
"$1" -OrganizationId="$2" -ProductId="$3" -ArtifactId="$4" -ClientId="$5" -ClientSecretEnvVar=EPIC_CLIENT_SECRET -mode=UploadBinary -BuildRoot="$SRC" -CloudDir="$PWD/out/cloud" -BuildVersion="$V-win64" -AppLaunch="Night Chase.exe" -AppArgs=""
