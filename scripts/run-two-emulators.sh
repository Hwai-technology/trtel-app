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
METRO_PORT="${METRO_PORT:-8081}"

is_serial_online() {
  adb devices | awk -v s="$1" '$1==s && $2=="device" {found=1} END {exit !found}'
}

avd_exists() {
  emulator -list-avds 2>/dev/null | grep -qx "$1"
}

boot_avd_on_port() {
  local avd="$1"
  local port="$2"
  local serial="emulator-${port}"
  if is_serial_online "$serial"; then
    echo "[tarteel] $avd ($serial) is already running."
    return 0
  fi
  if ! avd_exists "$avd"; then
    echo "[tarteel] Warning: AVD '$avd' not found — skipping."
    return 1
  fi
  echo "[tarteel] Starting $avd on $serial..."
  nohup emulator -avd "$avd" -port "$port" -no-snapshot-save >"/tmp/android-${avd}.log" 2>&1 &
  return 0
}

wait_for_serial() {
  local serial="$1"
  echo "[tarteel] Waiting for $serial to finish booting..."
  adb -s "$serial" wait-for-device
  until [ "$(adb -s "$serial" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do
    sleep 2
  done
  adb -s "$serial" reverse "tcp:${METRO_PORT}" "tcp:${METRO_PORT}" >/dev/null 2>&1 || true
  adb -s "$serial" reverse "tcp:${BACKEND_PORT}" "tcp:${BACKEND_PORT}" >/dev/null 2>&1 || true
  echo "[tarteel] $serial is ready and ports ${METRO_PORT} & ${BACKEND_PORT} are forwarded!"
}

# Boot both emulators if they aren't already running
BOOTED_1=0
BOOTED_2=0
if boot_avd_on_port "$AVD_1" 5554; then BOOTED_1=1; fi
if boot_avd_on_port "$AVD_2" 5556; then BOOTED_2=1; fi

if [ "$BOOTED_1" -eq 1 ]; then wait_for_serial "emulator-5554"; fi
if [ "$BOOTED_2" -eq 1 ]; then wait_for_serial "emulator-5556"; fi

# Forward ports on any additional connected physical USB devices too
for serial in $(adb devices | awk 'NR>1 && $2=="device" {print $1}'); do
  adb -s "$serial" reverse "tcp:${METRO_PORT}" "tcp:${METRO_PORT}" >/dev/null 2>&1 || true
  adb -s "$serial" reverse "tcp:${BACKEND_PORT}" "tcp:${BACKEND_PORT}" >/dev/null 2>&1 || true
done

# Ensure Expo Go is installed on emulator-5556 (copy from emulator-5554 if missing)
if [ "$BOOTED_1" -eq 1 ] && [ "$BOOTED_2" -eq 1 ]; then
  if ! adb -s emulator-5556 shell pm path host.exp.exponent >/dev/null 2>&1; then
    APK_PATH="$(adb -s emulator-5554 shell pm path host.exp.exponent 2>/dev/null | head -n 1 | cut -d: -f2 | tr -d '\r')"
    if [ -n "$APK_PATH" ]; then
      echo "[tarteel] Installing Expo Go onto emulator-5556..."
      adb -s emulator-5554 pull "$APK_PATH" /tmp/expo-go.apk >/dev/null
      adb -s emulator-5556 install -r /tmp/expo-go.apk >/dev/null
    fi
  fi
fi

EXPO_URL="exp://127.0.0.1:${METRO_PORT}"

# Background watcher: as soon as Metro responds on 8081, open Expo Go on ALL connected devices!
(
  for _ in $(seq 1 45); do
    if curl -s "http://127.0.0.1:${METRO_PORT}/status" 2>/dev/null | grep -q "running"; then
      sleep 1
      for serial in $(adb devices | awk 'NR>1 && $2=="device" {print $1}'); do
        adb -s "$serial" reverse "tcp:${METRO_PORT}" "tcp:${METRO_PORT}" >/dev/null 2>&1 || true
        adb -s "$serial" reverse "tcp:${BACKEND_PORT}" "tcp:${BACKEND_PORT}" >/dev/null 2>&1 || true
        adb -s "$serial" shell am start -a android.intent.action.VIEW -d "$EXPO_URL" host.exp.exponent >/dev/null 2>&1 || true
      done
      break
    fi
    sleep 1
  done
) &

echo "[tarteel] Starting MongoDB + Backend + Expo Metro on port ${METRO_PORT}..."
exec bash "$ROOT_DIR/scripts/dev-all.sh" start "$@"
