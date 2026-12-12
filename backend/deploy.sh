#!/usr/bin/env bash
set -euo pipefail

BACKEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$BACKEND_DIR"

COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE=".env.prod"
RESET_ALL=0

usage() {
  cat <<EOF
Usage: ./deploy.sh [options]

Options:
  -r, --reset    Stop & delete Tarteel containers, internal network, and MongoDB volume,
                 then rebuild from scratch and run the database seeder automatically.
  -h, --help     Show this help message.

Notes:
  - Only affects the isolated 'tarteel-backend-stack' (never touches MOODIF, Kora, or Caddy).
  - Auto-generates .env.prod via ./scripts/generate-secrets.sh if missing.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    -r|--reset)
      RESET_ALL=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "[deploy] Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

# 1. Ensure .env.prod exists with strong secrets (and sync seed passwords on -r)
if [ ! -f "$ENV_FILE" ]; then
  echo "[deploy] $ENV_FILE not found — generating strong secrets..."
  chmod +x ./scripts/generate-secrets.sh
  ./scripts/generate-secrets.sh
elif [ "$RESET_ALL" -eq 1 ]; then
  echo "[deploy] (-r) Syncing seed passwords in $ENV_FILE..."
  chmod +x ./scripts/generate-secrets.sh
  ./scripts/generate-secrets.sh --sync-seed
fi

# 2. Ensure shared external Caddy proxy network exists
if ! docker network inspect caddy_proxy >/dev/null 2>&1; then
  echo "[deploy] Creating external network 'caddy_proxy'..."
  docker network create caddy_proxy >/dev/null
fi

# 3. Validate compose configuration before applying
echo "[deploy] Validating $COMPOSE_FILE with $ENV_FILE..."
AUTO_SEED_ON_EMPTY=true docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" config --quiet

# 4. Handle legacy/conflicting Tarteel containers from older compose project names
cleanup_legacy_tarteel_containers() {
  for cname in tarteel-backend tarteel-mongodb; do
    if docker ps -a --format '{{.Names}}' | grep -qx "$cname"; then
      local proj
      proj="$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$cname" 2>/dev/null || echo "")"
      if [ "$RESET_ALL" -eq 1 ] || [ "$proj" != "tarteel-backend-stack" ]; then
        echo "[deploy] Stopping & removing existing container '$cname' (project: '${proj:-none}')..."
        docker rm -f "$cname" >/dev/null 2>&1 || true
      fi
    fi
  done
}

# 5. Optional full reset (-r): wipe ONLY Tarteel containers + MongoDB volume
if [ "$RESET_ALL" -eq 1 ]; then
  echo "[deploy] (-r) Removing Tarteel containers, internal network, and MongoDB volume..."
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" down -v --remove-orphans || true
  cleanup_legacy_tarteel_containers
  docker network rm tarteel_db_net backend_tarteel_internal >/dev/null 2>&1 || true
  docker volume rm tarteel_prod_mongo_data >/dev/null 2>&1 || true
  echo "[deploy] Rebuilding Tarteel backend image cleanly (--no-cache)..."
  AUTO_SEED_ON_EMPTY=true docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" build --no-cache
else
  cleanup_legacy_tarteel_containers
fi

# 5. Start stack with automatic seeding enabled
echo "[deploy] Deploying tarteel-backend-stack..."
AUTO_SEED_ON_EMPTY=true docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" up -d --build

# 6. Wait for backend health check
echo "[deploy] Waiting for tarteel-backend to become healthy..."
for i in $(seq 1 30); do
  STATUS="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' tarteel-backend 2>/dev/null || echo "starting")"
  if [ "$STATUS" = "healthy" ]; then
    break
  fi
  if [ "$i" -eq 30 ]; then
    echo "[deploy] ERROR: tarteel-backend did not become healthy in time (status: $STATUS)." >&2
    docker logs tarteel-backend --tail 40 >&2 || true
    exit 1
  fi
  sleep 2
done

# 7. Guarantee explicit fresh seed on -r (in case volume/data persisted unexpectedly)
if [ "$RESET_ALL" -eq 1 ]; then
  echo "[deploy] Verifying fresh seed after reset..."
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T \
    -e ALLOW_DESTRUCTIVE_SEED=true tarteel-backend node dist/scripts/seed.js
fi

echo ""
echo "=== Deployment Status ==="
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" ps
echo ""
echo "=== Recent Backend Logs ==="
docker logs tarteel-backend --tail 20
echo ""
echo "[deploy] Done! Tarteel Backend is live on tarteel-backend:18410 (via caddy_proxy)."
