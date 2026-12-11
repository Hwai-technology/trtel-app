#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
export JAVA_HOME="${JAVA_HOME:-/usr/lib/jvm/java-21-temurin-jdk}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

AVD_1="${AVD_1:-Pixel_8_API_36}"
AVD_2="${AVD_2:-Pixel_8_Student_API_36}"
BACKEND_PORT="${PORT:-4100}"

is_serial_online() {
  adb devices | awk -v s="$1" '$1==s && $2=="device" {found=1} END {exit !found}'
}

boot_avd_on_port() {
  local avd="$1"
  local port="$2"
  local serial="emulator-${port}"
  if is_serial_online "$serial"; then
    echo "[tarteel] $avd ($serial) is already running."
  else
    echo "[tarteel] Starting $avd on $serial..."
    nohup emulator -avd "$avd" -port "$port" -no-snapshot-save >"/tmp/android-${avd}.log" 2>&1 &
  fi
}

wait_for_serial() {
  local serial="$1"
  echo "[tarteel] Waiting for $serial to finish booting..."
  adb -s "$serial" wait-for-device
  until [ "$(adb -s "$serial" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do
    sleep 2
  done
  adb -s "$serial" reverse tcp:8081 tcp:8081 >/dev/null 2>&1 || true
  adb -s "$serial" reverse "tcp:${BACKEND_PORT}" "tcp:${BACKEND_PORT}" >/dev/null 2>&1 || true
  echo "[tarteel] $serial is ready and ports 8081 & ${BACKEND_PORT} are forwarded!"
}

boot_avd_on_port "$AVD_1" 5554
boot_avd_on_port "$AVD_2" 5556

wait_for_serial "emulator-5554"
wait_for_serial "emulator-5556"

# Ensure Expo Go is installed on emulator-5556 (copy from emulator-5554 if missing)
if ! adb -s emulator-5556 shell pm path host.exp.exponent >/dev/null 2>&1; then
  APK_PATH="$(adb -s emulator-5554 shell pm path host.exp.exponent 2>/dev/null | head -n 1 | cut -d: -f2 | tr -d '\r')"
  if [ -n "$APK_PATH" ]; then
    echo "[tarteel] Installing Expo Go onto emulator-5556..."
    adb -s emulator-5554 pull "$APK_PATH" /tmp/expo-go.apk >/dev/null
    adb -s emulator-5556 install -r /tmp/expo-go.apk >/dev/null
  fi
fi

LAN_IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
EXPO_URL="exp://${LAN_IP:-10.0.2.2}:8081"

# Background watcher: as soon as Metro responds on 8081, open Expo Go on BOTH phones!
(
  for _ in $(seq 1 40); do
    if curl -s http://127.0.0.1:8081/status 2>/dev/null | grep -q "running"; then
      sleep 1
      adb -s emulator-5554 shell am start -a android.intent.action.VIEW -d "$EXPO_URL" host.exp.exponent >/dev/null 2>&1 || true
      adb -s emulator-5556 shell am start -a android.intent.action.VIEW -d "$EXPO_URL" host.exp.exponent >/dev/null 2>&1 || true
      break
    fi
    sleep 1
  done
) &

echo "[tarteel] Starting MongoDB + Backend + Expo Metro for both emulators..."
exec bash "$ROOT_DIR/scripts/dev-all.sh" start "$@"
