#!/bin/bash
# builds the Windows version from the game folder next door: dist/NightChase-Setup.exe, and dist/win-unpacked, the folder the shops get. Needs node, npx and makensis (apt install nsis)
set -eo pipefail; cd "$(dirname "$0")"; G=../night-chase; [ -d "$G" ] || G=../game; rm -rf game; mkdir game; [ -d node_modules ] || npm ci
cp "$G"/*.js "$G"/*.woff2 "$G"/icon.png "$G"/index.html pc.js game/; sed -i 's#<script src="pad.js"></script>#&<script src="pc.js"></script>#' game/index.html; grep -q 'pc.js' game/index.html
for f in game/*.js; do case $f in *three*) ;; *) npx --yes esbuild@0.24.2 "$f" --minify --charset=utf8 --target=chrome120 --log-level=error --outfile=.m.js && mv .m.js "$f";; esac; done
node -e "const fs=require('fs'),o={};for(const f of fs.readdirSync('game'))o[f]=fs.readFileSync('game/'+f).toString('base64');fs.writeFileSync('update.gz',require('zlib').gzipSync(JSON.stringify(o),{level:9}))"
[ "$1" = game ] && exit 0
V=$(node -p "require('./package.json').version"); rm -rf dist; npx electron-builder --win --x64 | grep -E "packaging|error|warn" || true; D=$PWD/dist/win-unpacked; [ -f "$D/Night Chase.exe" ]
rm -f "$D/dxcompiler.dll" "$D/dxil.dll" # only WebGPU uses them
(cd "$D"; find . -type f | sed 's#^\./##; s#/#\\#g; s#.*#Delete "$INSTDIR\\&"#'; find . -mindepth 1 -type d | sort -r | sed 's#^\./##; s#/#\\#g; s#.*#RMDir "$INSTDIR\\&"#') > dist/gone.nsh
ICO=$(find dist -name 'icon.ico' | head -1); makensis -V3 "-DDIR=$D" "-DVER=$V" "-DOUT=$PWD/dist/NightChase-Setup.exe" "-DICO=$PWD/$ICO" "-DGONE=$PWD/dist/gone.nsh" res/installer.nsi | grep -E 'data:|Total size|rror' || true; du -sh "$D"; ls -la dist/*.exe
