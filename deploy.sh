#!/usr/bin/env bash
set -euo pipefail

# Unified Root Deploy Script for Tarteel (Backend + MongoDB + Public Website)
# Usage:
#   ./deploy.sh       -> Deploy/update BOTH backend & website (preserves DB data; auto-seeds if empty)
#   ./deploy.sh -r    -> Full reset of ONLY Tarteel containers + MongoDB volume, rebuild both & auto-seed

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
WEBSITE_DIR="$ROOT_DIR/website"

RESET_FLAG=""
case "${1:-}" in
  -r|--reset)
    RESET_FLAG="-r"
    ;;
  -h|--help)
    cat <<EOF
Usage: ./deploy.sh [options]

Deploys BOTH Tarteel Backend (tarteel-backend + tarteel-mongodb) AND Tarteel Website (tarteel-web).

Options:
  -r, --reset    Stop & remove ONLY Tarteel containers (backend, mongodb, website) and
                 MongoDB volume, rebuild everything cleanly, and auto-seed the database.
  -h, --help     Show this help message.
EOF
    exit 0
    ;;
  "")
    ;;
  *)
    echo "[tarteel-deploy] Unknown option: $1" >&2
    exit 1
    ;;
esac

echo "=========================================="
echo "[tarteel-deploy] 1/2 Deploying Backend..."
echo "=========================================="
chmod +x "$BACKEND_DIR/deploy.sh"
"$BACKEND_DIR/deploy.sh" ${RESET_FLAG:+"$RESET_FLAG"}

echo ""
echo "=========================================="
echo "[tarteel-deploy] 2/3 Syncing Signed APK..."
echo "=========================================="
chmod +x "$ROOT_DIR/scripts/sync-latest-apk.sh"
"$ROOT_DIR/scripts/sync-latest-apk.sh" || true

echo ""
echo "=========================================="
echo "[tarteel-deploy] 3/3 Deploying Website..."
echo "=========================================="
cd "$WEBSITE_DIR"
if [ -n "$RESET_FLAG" ]; then
  docker compose down --remove-orphans || true
  docker rm -f tarteel-web >/dev/null 2>&1 || true
  docker compose build --no-cache
fi
docker compose up -d --build

echo "[tarteel-deploy] Waiting for tarteel-web to become healthy..."
for i in $(seq 1 20); do
  STATUS="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' tarteel-web 2>/dev/null || echo "starting")"
  if [ "$STATUS" = "healthy" ]; then
    break
  fi
  if [ "$i" -eq 20 ]; then
    echo "[tarteel-deploy] ERROR: tarteel-web did not become healthy (status: $STATUS)." >&2
    docker logs tarteel-web --tail 20 >&2 || true
    exit 1
  fi
  sleep 2
done

echo ""
echo "=== Unified Tarteel Stack Status ==="
docker ps --filter "name=tarteel-" --format "table {{.Names}}\t{{.Status}}\t{{.Networks}}\t{{.Ports}}"
echo ""
echo "[tarteel-deploy] All Tarteel services (Backend + MongoDB + Website) are live & healthy!"
