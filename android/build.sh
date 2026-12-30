#!/bin/bash
# builds night-chase.apk from the game folder next door.  bash build.sh store [n]: night-chase.aab for Google Play instead (n: the n-th upload of the same version)
set -eo pipefail; unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS; cd "$(dirname "$0")"; G=../night-chase; [ -d "$G" ] || G=../game; B=/opt/asdk/build-tools/34.0.0; J=/opt/asdk/platforms/android-34/android.jar; rm -rf out; mkdir -p out/assets/www out/c
for f in index.html math.js words.js lang.js engine.js drift.js samples.js music.js ears.js storm.js fire.js cars.js sim.js damage.js course.js heights.js seat.js cabin.js boom.js fleet.js garage.js events.js finish.js shortcut.js wild.js views.js forks.js trains.js streets.js autos.js feel.js tasks.js moto.js rivals.js pedals.js solid.js places.js cine.js sound.js tilt.js online.js game.js pad.js three.min.js rubik-hebrew-wght-normal.woff2 rubik-latin-wght-normal.woff2 rubik-cyrillic-wght-normal.woff2 rubik-arabic-wght-normal.woff2; do cp "$G/$f" out/assets/www/; done
# smaller scripts, which also start faster; names shared between the files stay. Without npx the files go in as they are
if command -v npx > /dev/null; then for f in out/assets/www/*.js; do case $f in *three*) ;; *) npx --yes esbuild@0.24.2 "$f" --minify --charset=utf8 --target=chrome80 --log-level=error --outfile=out/m.js && mv out/m.js "$f";; esac; done; fi
APP=$(sed -n 's/^app=//p' play-games.properties | tr -d '[:space:]'); M=AndroidManifest.xml; R=(); X=(); JARS=(); SRC=(src/game/nightchase/*.java)
if [ "$1" = store ]; then # Google Play: a newer Android to aim at, no updating by itself, its own version numbers (17 -> 170, 171...)
  B=/opt/asdk/build-tools/36.0.0; J=/opt/asdk/platforms/android-36/android.jar; M=out/store.xml; X=(--proto-format); SRC=($(ls src/game/nightchase/*.java | grep -v Fresh.java) store/Fresh.java)
  python3 - "${2:-0}" <<'P'
import sys, re; s = open('AndroidManifest.xml').read(); n = int(sys.argv[1]); assert 0 <= n <= 9
def r(a, b):
    global s; assert s.count(a) == 1, a; s = s.replace(a, b)
r('<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES"/>', ''); r('android:targetSdkVersion="34"', 'android:targetSdkVersion="36"'); r('<application ', '<application android:enableOnBackInvokedCallback="false" ')
s = re.sub(r'versionCode="(\d+)"', lambda m: 'versionCode="%d"' % (int(m[1]) * 10 + n), s); open('out/store.xml', 'w').write(s)
P
fi; CP=$J
$B/aapt2 compile --dir res -o out/r.zip
if [ -n "$APP" ]; then # with Google Play Games
  bash play/fetch.sh; cp play-games.properties out/assets/; SRC+=(play/Games.java)
  python3 - "$APP" "$M" <<'P'
import sys; s = open(sys.argv[2]).read(); app = sys.argv[1]
q = '<queries><package android:name="com.google.android.gms"/><package android:name="com.android.vending"/><package android:name="com.google.android.play.games"/></queries>\n<application '
g = '<meta-data android:name="com.google.android.gms.games.APP_ID" android:value="@string/games_app_id"/><meta-data android:name="com.google.android.gms.version" android:value="@integer/google_play_services_version"/><meta-data android:name="com.google.android.gms.games.version" android:value="@string/play_games_sdk_version"/><activity android:name="com.google.android.gms.common.api.GoogleApiActivity" android:theme="@android:style/Theme.Translucent.NoTitleBar" android:exported="false"/><activity android:name="com.google.android.gms.games.internal.v2.resolution.GamesResolutionActivity" android:exported="false" android:theme="@style/Theme.Games.Transparent"/>\n</application>'
open('out/AndroidManifest.xml', 'w').write(s.replace('<application ', q, 1).replace('</application>', g, 1)); import os; os.makedirs('out/gres/values'); open('out/gres/values/g.xml', 'w').write('<resources><string name="games_app_id" translatable="false">%s</string></resources>' % app)
P
  M=out/AndroidManifest.xml; $B/aapt2 compile --dir out/gres -o out/g.zip; R+=(-R out/g.zip); P=()
  for d in play/libs/*/; do n=$(basename "$d"); [ -f "$d/classes.jar" ] && JARS+=("$d/classes.jar"); if [ -n "$(ls -A "$d/res" 2>/dev/null)" ]; then $B/aapt2 compile --dir "$d/res" -o "out/l-$n.zip"; R+=(-R "out/l-$n.zip"); fi; P+=("$(grep -o 'package="[^"]*"' "$d/AndroidManifest.xml" | head -1 | cut -d'"' -f2)"); done
  JARS+=(play/libs/*.jar); CP=$J:$(IFS=:; echo "${JARS[*]}"); X+=(--auto-add-overlay --java out/gen --extra-packages "$(printf '%s\n' "${P[@]}" | sort -u | paste -sd:)")
fi
$B/aapt2 link -o out/a.apk -I $J --manifest $M -A out/assets -0 woff2 "${X[@]}" "${R[@]}" out/r.zip
[ -d out/gen ] && SRC+=($(find out/gen -name '*.java')); javac -parameters -nowarn --release 8 -cp "$CP" -d out/c "${SRC[@]}" 2>&1 | grep -v -i "warning\|^Note" || true
$B/d8 --release --min-api 26 --lib $J --output out $(find out/c -name '*.class') "${JARS[@]}"
STORE=$1; if [ "$STORE" != store ]; then (cd out && zip -q a.apk classes*.dex); $B/zipalign -f 4 out/a.apk out/b.apk; fi
# key.jks and key.pass sign the app and are never committed: an update installs only when it is signed with the same key
[ -f key.pass ] || head -c 18 /dev/urandom | base64 | tr -d '+/=\n' > key.pass
[ -f key.jks ] || keytool -genkeypair -keystore key.jks -storepass "$(cat key.pass)" -alias k -keyalg RSA -keysize 2048 -validity 10000 -dname CN=NightChase 2>/dev/null
if [ "$STORE" = store ]; then
  mkdir -p out/m/manifest out/m/dex; (cd out/m && unzip -q ../a.apk && mv AndroidManifest.xml manifest/ && mv ../classes*.dex dex/ && zip -qr ../base.zip .); rm -f ../night-chase.aab
  java -jar /opt/asdk/bundletool.jar build-bundle --modules=out/base.zip --output=../night-chase.aab
  jarsigner -keystore key.jks -storepass:file key.pass -sigalg SHA256withRSA -digestalg SHA-256 ../night-chase.aab k > /dev/null; jarsigner -verify ../night-chase.aab | grep -m1 verified; ls -la ../night-chase.aab; exit 0
fi
$B/apksigner sign --ks key.jks --ks-pass file:key.pass --out ../night-chase.apk out/b.apk; $B/apksigner verify --verbose ../night-chase.apk | head -4; $B/aapt dump badging ../night-chase.apk | grep -E "^package|sdkV|targetS|application-label:|launchable|uses-perm"; ls -la ../night-chase.apk; rm -f ../night-chase.apk.idsig
