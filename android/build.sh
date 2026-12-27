#!/bin/bash
# builds night-chase.apk from the game folder next door
set -eo pipefail; unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS; cd "$(dirname "$0")"; G=../night-chase; [ -d "$G" ] || G=../game; B=/opt/asdk/build-tools/34.0.0; J=/opt/asdk/platforms/android-34/android.jar; rm -rf out; mkdir -p out/assets/www out/c
for f in index.html math.js words.js lang.js engine.js drift.js samples.js music.js ears.js storm.js fire.js cars.js sim.js damage.js course.js heights.js seat.js cabin.js boom.js fleet.js garage.js events.js finish.js shortcut.js wild.js views.js forks.js trains.js streets.js autos.js feel.js tasks.js moto.js rivals.js cine.js sound.js tilt.js online.js game.js pad.js three.min.js rubik-hebrew-wght-normal.woff2 rubik-latin-wght-normal.woff2 rubik-cyrillic-wght-normal.woff2 rubik-arabic-wght-normal.woff2; do cp "$G/$f" out/assets/www/; done
# smaller scripts, which also start faster; names shared between the files stay. Without npx the files go in as they are
if command -v npx > /dev/null; then for f in out/assets/www/*.js; do case $f in *three*) ;; *) npx --yes esbuild@0.24.2 "$f" --minify --charset=utf8 --target=chrome80 --log-level=error --outfile=out/m.js && mv out/m.js "$f";; esac; done; fi
APP=$(sed -n 's/^app=//p' play-games.properties | tr -d '[:space:]'); M=AndroidManifest.xml; R=(); X=(); CP=$J; JARS=(); SRC=(src/game/nightchase/*.java)
$B/aapt2 compile --dir res -o out/r.zip
if [ -n "$APP" ]; then # with Google Play Games
  bash play/fetch.sh; cp play-games.properties out/assets/; M=out/AndroidManifest.xml; SRC+=(play/Games.java)
  python3 - "$APP" <<'P'
import sys; s = open('AndroidManifest.xml').read(); app = sys.argv[1]
q = '<queries><package android:name="com.google.android.gms"/><package android:name="com.android.vending"/><package android:name="com.google.android.play.games"/></queries>\n<application '
g = '<meta-data android:name="com.google.android.gms.games.APP_ID" android:value="@string/games_app_id"/><meta-data android:name="com.google.android.gms.version" android:value="@integer/google_play_services_version"/><meta-data android:name="com.google.android.gms.games.version" android:value="@string/play_games_sdk_version"/><activity android:name="com.google.android.gms.common.api.GoogleApiActivity" android:theme="@android:style/Theme.Translucent.NoTitleBar" android:exported="false"/><activity android:name="com.google.android.gms.games.internal.v2.resolution.GamesResolutionActivity" android:exported="false" android:theme="@style/Theme.Games.Transparent"/>\n</application>'
open('out/AndroidManifest.xml', 'w').write(s.replace('<application ', q, 1).replace('</application>', g, 1)); import os; os.makedirs('out/gres/values'); open('out/gres/values/g.xml', 'w').write('<resources><string name="games_app_id" translatable="false">%s</string></resources>' % app)
P
  $B/aapt2 compile --dir out/gres -o out/g.zip; R+=(-R out/g.zip); P=()
  for d in play/libs/*/; do n=$(basename "$d"); [ -f "$d/classes.jar" ] && JARS+=("$d/classes.jar"); if [ -n "$(ls -A "$d/res" 2>/dev/null)" ]; then $B/aapt2 compile --dir "$d/res" -o "out/l-$n.zip"; R+=(-R "out/l-$n.zip"); fi; P+=("$(grep -o 'package="[^"]*"' "$d/AndroidManifest.xml" | head -1 | cut -d'"' -f2)"); done
  JARS+=(play/libs/*.jar); CP=$J:$(IFS=:; echo "${JARS[*]}"); X=(--auto-add-overlay --java out/gen --extra-packages "$(printf '%s\n' "${P[@]}" | sort -u | paste -sd:)")
fi
$B/aapt2 link -o out/a.apk -I $J --manifest $M -A out/assets -0 woff2 "${X[@]}" "${R[@]}" out/r.zip
[ -d out/gen ] && SRC+=($(find out/gen -name '*.java')); javac -parameters -nowarn --release 8 -cp "$CP" -d out/c "${SRC[@]}" 2>&1 | grep -v -i "warning\|^Note" || true
$B/d8 --release --min-api 26 --lib $J --output out $(find out/c -name '*.class') "${JARS[@]}"; (cd out && zip -q a.apk classes*.dex); $B/zipalign -f 4 out/a.apk out/b.apk
# key.jks and key.pass sign the app and are never committed: an update installs only when it is signed with the same key
[ -f key.pass ] || head -c 18 /dev/urandom | base64 | tr -d '+/=\n' > key.pass
[ -f key.jks ] || keytool -genkeypair -keystore key.jks -storepass "$(cat key.pass)" -alias k -keyalg RSA -keysize 2048 -validity 10000 -dname CN=NightChase 2>/dev/null
$B/apksigner sign --ks key.jks --ks-pass file:key.pass --out ../night-chase.apk out/b.apk; $B/apksigner verify --verbose ../night-chase.apk | head -4; $B/aapt dump badging ../night-chase.apk | grep -E "^package|sdkV|targetS|application-label:|launchable|uses-perm"; ls -la ../night-chase.apk; rm -f ../night-chase.apk.idsig
