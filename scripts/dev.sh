#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# Auto-detect Java 21
if [ -z "${JAVA_HOME:-}" ] || [ ! -x "${JAVA_HOME}/bin/java" ]; then
  if [ -x "$HOME/.jdk/jdk-21.0.6+7/bin/java" ]; then
    export JAVA_HOME="$HOME/.jdk/jdk-21.0.6+7"
  elif [ -x "/usr/lib/jvm/java-21-temurin-jdk/bin/java" ]; then
    export JAVA_HOME="/usr/lib/jvm/java-21-temurin-jdk"
  fi
fi

export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="${JAVA_HOME:+$JAVA_HOME/bin:}$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

BACKEND_PORT="${PORT:-4100}"
METRO_PORT="${METRO_PORT:-8081}"
AVD_NAME="${AVD_NAME:-Pixel_8_API_36}"
PACKAGE_NAME="com.hwaitechnology.tarteel"

# Force ALL app traffic in `npm run dev` to the local backend (never external production)
export EXPO_PUBLIC_MONGO_GATEWAY_URL="http://127.0.0.1:${BACKEND_PORT}"
export EXPO_PUBLIC_FORCE_LOCAL_BACKEND="true"
export EXPO_PUBLIC_ENABLE_QUICK_LOGIN="true"
export EXPO_PUBLIC_ALLOW_DEV_MODE="true"
export EXPO_PUBLIC_BYPASS_FORCE_UPDATE="true"

BACKEND_PID=""
STARTED_BACKEND=0

cleanup() {
  trap - INT TERM EXIT
  echo ""
  echo "[tarteel:dev] Shutting down..."
  if [ "$STARTED_BACKEND" -eq 1 ] && [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo "[tarteel:dev] Stopping local backend (PID $BACKEND_PID)..."
    kill -TERM "$BACKEND_PID" 2>/dev/null || true
    wait "$BACKEND_PID" 2>/dev/null || true
  fi
  echo "[tarteel:dev] Stopped cleanly."
  exit 0
}
trap cleanup INT TERM EXIT

is_port_open() {
  local port="$1"
  node -e "
    const net = require('node:net');
    const s = net.connect({ host: '127.0.0.1', port: ${port} });
    s.on('connect', () => { s.end(); process.exit(0); });
    s.on('error', () => process.exit(1));
    setTimeout(() => process.exit(1), 1200);
  " 2>/dev/null
}

free_port() {
  local port="$1"
  if ! is_port_open "$port"; then return 0; fi
  echo "[tarteel:dev] Freeing port ${port}..."
  if command -v fuser >/dev/null 2>&1; then
    fuser -k "${port}/tcp" >/dev/null 2>&1 || true
  elif command -v lsof >/dev/null 2>&1; then
    local pids
    pids="$(lsof -ti "tcp:${port}" 2>/dev/null || true)"
    [ -n "$pids" ] && kill -TERM $pids >/dev/null 2>&1 || true
  fi
  sleep 1
}

# 1) Start local MongoDB if needed
if is_port_open 27017; then
  echo "[tarteel:dev] MongoDB is already running on 127.0.0.1:27017."
elif command -v docker >/dev/null 2>&1 && [ -f "$ROOT_DIR/backend/docker-compose.yml" ]; then
  echo "[tarteel:dev] Starting local MongoDB container..."
  docker compose -f "$ROOT_DIR/backend/docker-compose.yml" up -d mongodb || true
fi

# 2) Build & start local TypeScript backend (never external server)
if is_port_open "$BACKEND_PORT"; then
  echo "[tarteel:dev] Local backend is already running on http://127.0.0.1:${BACKEND_PORT}."
else
  echo "[tarteel:dev] Building local backend..."
  npm run build --prefix "$ROOT_DIR/backend"
  echo "[tarteel:dev] Starting local backend on http://127.0.0.1:${BACKEND_PORT}..."
  (cd "$ROOT_DIR/backend" && AUTO_SEED_ON_EMPTY=true node "$ROOT_DIR/backend/dist/main.js") &
  BACKEND_PID=$!
  STARTED_BACKEND=1
  for _ in $(seq 1 25); do
    is_port_open "$BACKEND_PORT" && break
    sleep 0.5
  done
  echo "[tarteel:dev] Local backend ready (PID $BACKEND_PID)."
fi

# 3) Pick ONE single device: Priority 1 = Physical USB phone, Priority 2 = Single Virtual Emulator
pick_single_device() {
  local usb_dev
  usb_dev="$(adb devices | awk 'NR>1 && $2=="device" && $1 !~ /^emulator-/ {print $1; exit}')"
  if [ -n "$usb_dev" ]; then
    echo "$usb_dev"
    return 0
  fi

  local running_emu
  running_emu="$(adb devices | awk 'NR>1 && $2=="device" && $1 ~ /^emulator-/ {print $1; exit}')"
  if [ -n "$running_emu" ]; then
    echo "$running_emu"
    return 0
  fi

  echo "[tarteel:dev] No USB phone detected — booting single virtual emulator ($AVD_NAME)..." >&2
  nohup emulator -avd "$AVD_NAME" -no-snapshot-load >/tmp/tarteel-dev-emulator.log 2>&1 &
  for _ in $(seq 1 90); do
    running_emu="$(adb devices | awk 'NR>1 && $2=="device" && $1 ~ /^emulator-/ {print $1; exit}')"
    if [ -n "$running_emu" ]; then
      local booted
      booted="$(adb -s "$running_emu" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)"
      if [ "$booted" = "1" ]; then
        echo "$running_emu"
        return 0
      fi
    fi
    sleep 2
  done
  return 1
}

TARGET_SERIAL="$(pick_single_device)"
if [ -z "$TARGET_SERIAL" ]; then
  echo "[tarteel:dev] ERROR: Could not find a USB phone or boot an Android emulator." >&2
  exit 1
fi

if [[ "$TARGET_SERIAL" == emulator-* ]]; then
  echo "[tarteel:dev] Target device (Virtual Emulator): $TARGET_SERIAL"
else
  echo "[tarteel:dev] Target device (Physical USB Phone): $TARGET_SERIAL"
fi

# 4) Prepare native Android project & build Debug APK (real app, not Expo Go)
if [ ! -d "$ROOT_DIR/android" ]; then
  echo "[tarteel:dev] Generating native Android project..."
  CI=1 npx expo prebuild --platform android --no-install
fi

[ -d "$ANDROID_HOME" ] && echo "sdk.dir=$ANDROID_HOME" > "$ROOT_DIR/android/local.properties"
mkdir -p "$ROOT_DIR/android/app/src/main/assets/fonts"
cp -f "$ROOT_DIR/src/assets/fonts/"*.ttf "$ROOT_DIR/android/app/src/main/assets/fonts/"
if [ -f "$ROOT_DIR/assets/audio/adhan_makkah.mp3" ]; then
  mkdir -p "$ROOT_DIR/android/app/src/main/res/raw"
  cp -f "$ROOT_DIR/assets/audio/adhan_makkah.mp3" "$ROOT_DIR/android/app/src/main/res/raw/adhan_makkah.mp3"
fi

echo "[tarteel:dev] Building native Debug APK (fast incremental build)..."
(cd "$ROOT_DIR/android" && ./gradlew assembleDebug --no-daemon)

APK_PATH="$ROOT_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
echo "[tarteel:dev] Installing Tarteel Debug APK onto $TARGET_SERIAL..."
adb -s "$TARGET_SERIAL" install -r "$APK_PATH"

# Forward BOTH Metro (8081) and Local Backend (4100) strictly to the chosen device
adb -s "$TARGET_SERIAL" reverse "tcp:${METRO_PORT}" "tcp:${METRO_PORT}"
adb -s "$TARGET_SERIAL" reverse "tcp:${BACKEND_PORT}" "tcp:${BACKEND_PORT}"

# 5) Start Metro with local-backend env & launch app on that single device
free_port "$METRO_PORT"
(
  for _ in $(seq 1 40); do
    if is_port_open "$METRO_PORT"; then
      sleep 1
      adb -s "$TARGET_SERIAL" shell am force-stop "$PACKAGE_NAME" >/dev/null 2>&1 || true
      adb -s "$TARGET_SERIAL" shell monkey -p "$PACKAGE_NAME" -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1 || true
      echo "[tarteel:dev] Launched $PACKAGE_NAME on $TARGET_SERIAL -> Local API http://127.0.0.1:${BACKEND_PORT}"
      break
    fi
    sleep 1
  done
) &

echo "[tarteel:dev] Starting Metro (API -> http://127.0.0.1:${BACKEND_PORT})..."
npx expo start --port "$METRO_PORT" --clear "$@"
