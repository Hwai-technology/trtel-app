#!/usr/bin/env bash
set -euo pipefail

# Ensure cron environment has standard paths for git & docker
export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:${PATH:-}"

BACKEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCRIPT_PATH="$BACKEND_DIR/$(basename "${BASH_SOURCE[0]}")"
REPO_ROOT="$(cd "$BACKEND_DIR/.." && pwd)"

BRANCH="${GIT_BRANCH:-main}"
REMOTE="${GIT_REMOTE:-origin}"
LOCK_FILE="${LOCK_FILE:-/tmp/tarteel-auto-deploy.lock}"
LOG_FILE="${LOG_FILE:-/tmp/tarteel-auto-deploy.log}"
MAINTENANCE_FLAG="${MAINTENANCE_FLAG:-/srv/docker/caddy/maintenance/tarteel.updating.flag}"
FORCE_DEPLOY=0

usage() {
  cat <<EOF
Usage: ./auto-deploy.sh [options]

Checks Git (${REMOTE}/${BRANCH}) for new commits. When an update is found:
  1. Enables instant maintenance mode via \$MAINTENANCE_FLAG
     (default: /srv/docker/caddy/maintenance/tarteel.updating.flag)
  2. Pulls latest ${BRANCH} (--ff-only)
  3. Runs ./deploy.sh (build, deploy, wait until healthy, auto-seed if empty)
  4. Automatically disables maintenance mode (guaranteed via trap)

Options:
  --install-cron     Install a cron job to run this script every 2 minutes (*/2 * * * *)
  --uninstall-cron   Remove the auto-deploy cron job
  --force            Run maintenance + deploy even if Git is already up to date
  -h, --help         Show this help message
EOF
}

install_cron() {
  local cron_line="*/2 * * * * ${SCRIPT_PATH} >> ${LOG_FILE} 2>&1"
  local existing
  existing="$(crontab -l 2>/dev/null || true)"
  if printf '%s\n' "$existing" | grep -Fq "$SCRIPT_PATH"; then
    echo "[auto-deploy] Cron job is already installed:"
    printf '%s\n' "$existing" | grep -F "$SCRIPT_PATH"
    return 0
  fi
  (
    printf '%s\n' "$existing" | sed '/^$/d'
    printf '%s\n' "$cron_line"
  ) | crontab -
  echo "[auto-deploy] Installed 2-minute cron job:"
  echo "  $cron_line"
  echo "[auto-deploy] View logs anytime with: tail -f ${LOG_FILE}"
}

uninstall_cron() {
  local existing
  existing="$(crontab -l 2>/dev/null || true)"
  if ! printf '%s\n' "$existing" | grep -Fq "$SCRIPT_PATH"; then
    echo "[auto-deploy] No cron job found for ${SCRIPT_PATH}."
    return 0
  fi
  printf '%s\n' "$existing" | grep -Fv "$SCRIPT_PATH" | crontab -
  echo "[auto-deploy] Removed cron job for ${SCRIPT_PATH}."
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --install-cron)
      install_cron
      exit 0
      ;;
    --uninstall-cron)
      uninstall_cron
      exit 0
      ;;
    --force)
      FORCE_DEPLOY=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "[auto-deploy] Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

# Acquire non-blocking exclusive lock so overlapping cron runs never collide
exec 200>"$LOCK_FILE"
if ! flock -n 200; then
  exit 0
fi

cd "$REPO_ROOT"

git fetch --quiet "$REMOTE" "$BRANCH"
LOCAL_SHA="$(git rev-parse HEAD)"
REMOTE_SHA="$(git rev-parse "${REMOTE}/${BRANCH}")"

if [ "$LOCAL_SHA" = "$REMOTE_SHA" ] && [ "$FORCE_DEPLOY" -ne 1 ]; then
  exit 0
fi

log() {
  printf '[auto-deploy %s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"
}

MAINT_ENABLED=0
cleanup_maintenance() {
  if [ "$MAINT_ENABLED" -eq 1 ]; then
    rm -f "$MAINTENANCE_FLAG"
    log "Maintenance mode disabled (removed $MAINTENANCE_FLAG)."
    MAINT_ENABLED=0
  fi
}
trap cleanup_maintenance EXIT INT TERM

log "New update detected on ${REMOTE}/${BRANCH}: ${LOCAL_SHA:0:7} -> ${REMOTE_SHA:0:7}"

# Enable maintenance page in Caddy (instant, zero reload)
MAINT_DIR="$(dirname "$MAINTENANCE_FLAG")"
if [ -d "$MAINT_DIR" ]; then
  printf 'updating %s -> %s at %s\n' "${LOCAL_SHA:0:7}" "${REMOTE_SHA:0:7}" "$(date -Iseconds)" > "$MAINTENANCE_FLAG"
  MAINT_ENABLED=1
  log "Maintenance mode enabled ($MAINTENANCE_FLAG)."
else
  log "Warning: maintenance directory '$MAINT_DIR' not found — continuing without maintenance flag."
fi

# Pull latest changes cleanly
if [ "$LOCAL_SHA" != "$REMOTE_SHA" ]; then
  log "Pulling latest ${REMOTE}/${BRANCH}..."
  git pull --ff-only "$REMOTE" "$BRANCH"
fi

# Build & deploy Tarteel backend (waits until healthy)
log "Running ./deploy.sh..."
cd "$BACKEND_DIR"
chmod +x ./deploy.sh
./deploy.sh

# Explicitly disable maintenance right after healthy deployment
cleanup_maintenance
log "Auto-deploy completed successfully at $(git -C "$REPO_ROOT" rev-parse --short HEAD)."
