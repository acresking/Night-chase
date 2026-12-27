#!/bin/bash
# downloads the Google Play Games library and what it needs into play/libs (once)
set -eo pipefail; cd "$(dirname "$0")"; mkdir -p libs
while IFS=: read -r g a v e; do [ -s "libs/$a.$e" ] || curl -fsS --retry 3 -o "libs/$a.$e" "https://dl.google.com/dl/android/maven2/${g//.//}/$a/$v/$a-$v.$e"; done < deps.txt
for f in libs/*.aar; do d="${f%.aar}"; [ -d "$d" ] || { mkdir -p "$d"; unzip -qo "$f" -d "$d"; }; done
