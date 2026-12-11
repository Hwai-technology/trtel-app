#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
MODE="${1:-debug}"

export JAVA_HOME="${JAVA_HOME:-/usr/lib/jvm/java-21-temurin-jdk}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
BACKEND_PORT="${PORT:-4100}"
PACKAGE_NAME="com.hwaitechnology.tarteel"

# 1. Regenerate all icon densities so the APK always carries the latest unified icon
bash "$ROOT_DIR/scripts/generate-icons.sh"

# 2. Build native Android APK
cd "$ROOT_DIR/android"
if [ "$MODE" = "release" ]; then
  echo "[tarteel] Building Android Release APK..."
  ./gradlew assembleRelease
  APK_PATH="$ROOT_DIR/android/app/build/outputs/apk/release/app-release.apk"
else
  echo "[tarteel] Building Android Debug APK..."
  ./gradlew assembleDebug
  APK_PATH="$ROOT_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
fi

if [ ! -f "$APK_PATH" ]; then
  echo "[tarteel] APK not found at $APK_PATH"
  exit 1
fi
echo "[tarteel] Built APK: $APK_PATH"

# 3. Install & launch on ALL connected Android devices / emulators (1 or 2+ phones)
DEVICES="$(adb devices | awk 'NR>1 && $2=="device" {print $1}')"
if [ -z "$DEVICES" ]; then
  echo "[tarteel] No running Android devices/emulators found. APK is ready at: $APK_PATH"
  exit 0
fi

for serial in $DEVICES; do
  echo "[tarteel] Installing Tarteel onto $serial..."
  adb -s "$serial" install -r "$APK_PATH"
  adb -s "$serial" reverse tcp:8081 tcp:8081 >/dev/null 2>&1 || true
  adb -s "$serial" reverse "tcp:${BACKEND_PORT}" "tcp:${BACKEND_PORT}" >/dev/null 2>&1 || true
  echo "[tarteel] Launching $PACKAGE_NAME on $serial..."
  adb -s "$serial" shell monkey -p "$PACKAGE_NAME" -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1 || true
done

echo "[tarteel] Installed & launched Tarteel on all connected devices!"
