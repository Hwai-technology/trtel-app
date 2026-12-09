#!/usr/bin/env bash
set -euo pipefail

AVD_NAME="${AVD_NAME:-Pixel_8_API_36}"

# Ensure Java 21 and Android SDK are in PATH even in existing terminal sessions
export JAVA_HOME="${JAVA_HOME:-/usr/lib/jvm/java-21-temurin-jdk}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

# Check if any Android device/emulator is already connected or booting
if adb devices | awk 'NR>1 && ($2=="device" || $2=="offline") {found=1} END {exit !found}'; then
  echo "Android emulator/device is already running. Starting Expo..."
else
  echo "Starting Android emulator ($AVD_NAME)..."
  nohup emulator -avd "$AVD_NAME" >/tmp/android-emulator.log 2>&1 &
  echo "Waiting for emulator to finish booting..."
  adb wait-for-device
  until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do
    sleep 2
  done
  echo "Emulator is ready!"
fi

exec npx expo start --android "$@"
