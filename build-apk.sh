#!/usr/bin/env bash
# Alternative to Android Studio. Requires a JDK or ECJ and Android SDK build tools.
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
bt="${BUILD_TOOLS:-$sdk/build-tools/35.0.0}"
android="${ANDROID_JAR:-$sdk/platforms/android-35/android.jar}"
test -f "$android" && test -x "$bt/aapt2" || { echo 'Set ANDROID_SDK_ROOT, or BUILD_TOOLS and ANDROID_JAR.'; exit 1; }
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/classes" "$tmp/dex" build
src=app/src/main
sed 's/<manifest /<manifest package="dev.wolfpack.studio.pack" /' "$src/AndroidManifest.xml" > "$tmp/AndroidManifest.xml"
"$bt/aapt2" compile --dir "$src/res" -o "$tmp/res.zip"
"$bt/aapt2" link -I "$android" --manifest "$tmp/AndroidManifest.xml" --min-sdk-version 26 --target-sdk-version 35 \
    --version-code 6 --version-name 0.4.0 -A "$src/assets" -o "$tmp/package.apk" "$tmp/res.zip"
if [[ -n "${ECJ_JAR:-}" ]]; then
  java -jar "$ECJ_JAR" -source 1.8 -target 1.8 -proc:none -bootclasspath "$android:$bt/core-lambda-stubs.jar" -d "$tmp/classes" "$src/java/dev/wolfpack/studio/MainActivity.java"
else
  javac -source 8 -target 8 -encoding UTF-8 -bootclasspath "$android:$bt/core-lambda-stubs.jar" -d "$tmp/classes" "$src/java/dev/wolfpack/studio/MainActivity.java"
fi
"$bt/d8" --min-api 26 --lib "$android" --output "$tmp/dex" "$tmp"/classes/dev/wolfpack/studio/*.class
python3 - "$tmp" <<'PY'
import sys,zipfile
with zipfile.ZipFile(sys.argv[1]+'/package.apk','a') as f:
    f.write(sys.argv[1]+'/dex/classes.dex','classes.dex',zipfile.ZIP_DEFLATED)
PY
"$bt/zipalign" -f -p 4 "$tmp/package.apk" "$tmp/aligned.apk"
# Per-developer test certificate. Keep your keystore outside the project.
keystore="${WOLF_KEYSTORE:-$HOME/.android/wolfpack-prototype.jks}"
if [[ ! -f "$keystore" ]]; then
  mkdir -p "$(dirname "$keystore")"
  (umask 077; keytool -genkeypair -keystore "$keystore" -alias wolfpack -keyalg RSA -keysize 3072 -validity 10000 \
    -dname 'CN=WolfPack AI Prototype' -storepass android -keypass android -noprompt)
fi
out=build/WolfPack-AI-v0.4.0.apk
"$bt/apksigner" sign --ks "$keystore" --ks-key-alias wolfpack --ks-pass pass:android --key-pass pass:android --out "$out" "$tmp/aligned.apk"
"$bt/zipalign" -c -p 4 "$out"
"$bt/apksigner" verify --verbose --print-certs "$out"
"$bt/aapt" dump badging "$out" | head -n 16 || true
echo "Built $out"
