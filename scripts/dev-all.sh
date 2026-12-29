#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

MODE="${1:-start}"
shift || true

BACKEND_PORT="${PORT:-4100}"
BACKEND_PID=""
EXPO_PID=""
STARTED_BACKEND=0

cleanup() {
  trap - INT TERM EXIT
  echo ""
  echo "[tarteel] Shutting down..."

  if [ -n "$EXPO_PID" ] && kill -0 "$EXPO_PID" 2>/dev/null; then
    kill -TERM "$EXPO_PID" 2>/dev/null || true
    wait "$EXPO_PID" 2>/dev/null || true
  fi

  if [ "$STARTED_BACKEND" -eq 1 ] && [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo "[tarteel] Stopping backend (PID $BACKEND_PID)..."
    kill -TERM "$BACKEND_PID" 2>/dev/null || true
    wait "$BACKEND_PID" 2>/dev/null || true
  fi

  echo "[tarteel] All services stopped cleanly."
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
  if ! is_port_open "$port"; then
    return 0
  fi
  echo "[tarteel] Freeing port ${port} from previous process..."
  if command -v fuser >/dev/null 2>&1; then
    fuser -k "${port}/tcp" >/dev/null 2>&1 || true
  elif command -v lsof >/dev/null 2>&1; then
    local pids
    pids="$(lsof -ti "tcp:${port}" 2>/dev/null || true)"
    if [ -n "$pids" ]; then
      kill -TERM $pids >/dev/null 2>&1 || true
    fi
  else
    local pids
    pids="$(ss -tlnp 2>/dev/null | awk -v p=":${port}" '$4 ~ p {print $6}' | sed -nE 's/.*pid=([0-9]+).*/\1/p' | sort -u)"
    if [ -n "$pids" ]; then
      kill -TERM $pids >/dev/null 2>&1 || true
    fi
  fi
  sleep 1
}

# 1) Ensure MongoDB is running (via Docker Compose if not listening on 27017)
if is_port_open 27017; then
  echo "[tarteel] MongoDB is already running on 127.0.0.1:27017."
else
  if command -v docker >/dev/null 2>&1 && [ -f "$ROOT_DIR/backend/docker-compose.yml" ]; then
    echo "[tarteel] Starting MongoDB via Docker Compose (backend/docker-compose.yml)..."
    docker compose -f "$ROOT_DIR/backend/docker-compose.yml" up -d mongodb || echo "[tarteel] Warning: could not start Docker MongoDB automatically."
  else
    echo "[tarteel] Note: MongoDB is not running on 27017 (continuing anyway)."
  fi
fi

# 2) Ensure TypeScript Backend is running on BACKEND_PORT
if is_port_open "$BACKEND_PORT"; then
  echo "[tarteel] Backend is already running on http://127.0.0.1:${BACKEND_PORT}."
else
  echo "[tarteel] Building TypeScript backend..."
  npm run build --prefix "$ROOT_DIR/backend"
  echo "[tarteel] Starting backend on http://0.0.0.0:${BACKEND_PORT}..."
  (cd "$ROOT_DIR/backend" && AUTO_SEED_ON_EMPTY=true node "$ROOT_DIR/backend/dist/main.js") &
  BACKEND_PID=$!
  STARTED_BACKEND=1

  for _ in $(seq 1 20); do
    if is_port_open "$BACKEND_PORT"; then
      break
    fi
    sleep 0.5
  done
  echo "[tarteel] Backend is ready (PID $BACKEND_PID)."
fi

# 3) Run requested Expo target
case "$MODE" in
  android)
    export JAVA_HOME="${JAVA_HOME:-/usr/lib/jvm/java-21-temurin-jdk}"
    export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
    export ANDROID_SDK_ROOT="$ANDROID_HOME"
    export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
    AVD_NAME="${AVD_NAME:-Pixel_8_API_36}"

    if adb devices | awk 'NR>1 && ($2=="device" || $2=="offline") {found=1} END {exit !found}'; then
      echo "[tarteel] Android emulator/device is already running."
    else
      echo "[tarteel] Starting Android emulator ($AVD_NAME)..."
      nohup emulator -avd "$AVD_NAME" >/tmp/android-emulator.log 2>&1 &
      adb wait-for-device
      until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do
        sleep 2
      done
      echo "[tarteel] Emulator is ready!"
    fi

    adb reverse tcp:8081 tcp:8081 >/dev/null 2>&1 || true
    adb reverse "tcp:${BACKEND_PORT}" "tcp:${BACKEND_PORT}" >/dev/null 2>&1 || true
    free_port 8081
    rm -rf /tmp/metro-* /tmp/haste-map-* "$ROOT_DIR/node_modules/.cache" >/dev/null 2>&1 || true
    npx expo start --android --port 8081 --clear "$@"
    ;;
  web)
    free_port 8081
    npx expo start --web --port 8081 --clear "$@"
    ;;
  ios)
    free_port 8081
    npx expo run:ios "$@"
    ;;
  start|*)
    free_port 8081
    rm -rf /tmp/metro-* /tmp/haste-map-* >/dev/null 2>&1 || true
    npx expo start --port 8081 --clear "$@"
    ;;
esac
