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

log() {
  printf '[auto-deploy %s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"
}

# Sync latest signed APK + release.json from GitHub Release 'latest' into ../output/ (atomic swap, zero downtime)
sync_latest_apk_from_github() {
  local output_dir="$REPO_ROOT/output"
  mkdir -p "$output_dir"

  local remote_url repo_slug
  remote_url="$(git -C "$REPO_ROOT" remote get-url "$REMOTE" 2>/dev/null || true)"
  repo_slug="$(printf '%s' "$remote_url" | sed -E 's#^(git@github\.com:|https://github\.com/)##; s#\.git$##')"
  if [ -z "$repo_slug" ] || [[ "$repo_slug" != */* ]]; then
    return 0
  fi

  local base_url="https://github.com/${repo_slug}/releases/download/latest"
  local auth_args=()
  if [ -n "${GITHUB_TOKEN:-}" ]; then
    auth_args=(-H "Authorization: Bearer ${GITHUB_TOKEN}")
  fi

  local tmp_meta="$output_dir/.release.json.tmp"
  if ! curl -fsSL "${auth_args[@]}" "${base_url}/release.json" -o "$tmp_meta" 2>/dev/null; then
    rm -f "$tmp_meta"
    return 0
  fi

  local remote_sha local_sha
  remote_sha="$(grep -oE '"sha256"\s*:\s*"[0-9a-f]+"' "$tmp_meta" | head -n 1 | cut -d'"' -f4 || true)"
  local_sha="$( [ -f "$output_dir/release.json" ] && grep -oE '"sha256"\s*:\s*"[0-9a-f]+"' "$output_dir/release.json" | head -n 1 | cut -d'"' -f4 || true )"

  if [ -n "$remote_sha" ] && [ "$remote_sha" = "$local_sha" ] && [ -f "$output_dir/tarteel-latest.apk" ]; then
    rm -f "$tmp_meta"
    return 0
  fi

  local tmp_apk="$output_dir/.tarteel-latest.apk.tmp"
  log "Downloading latest signed APK from GitHub Release (${repo_slug}@latest)..."
  if curl -fsSL "${auth_args[@]}" "${base_url}/tarteel-latest.apk" -o "$tmp_apk"; then
    local actual_sha
    actual_sha="$(sha256sum "$tmp_apk" | awk '{print $1}')"
    if [ -n "$remote_sha" ] && [ "$actual_sha" != "$remote_sha" ]; then
      log "ERROR: Downloaded APK SHA-256 mismatch — discarding corrupt download."
      rm -f "$tmp_apk" "$tmp_meta"
      return 1
    fi
    chmod 644 "$tmp_apk" "$tmp_meta"
    mv -f "$tmp_apk" "$output_dir/tarteel-latest.apk"
    mv -f "$tmp_meta" "$output_dir/release.json"
    log "Synced new signed APK to website downloads (sha256: ${actual_sha:0:12}...)."
  else
    rm -f "$tmp_apk" "$tmp_meta"
  fi
}

git fetch --quiet "$REMOTE" "$BRANCH"
LOCAL_SHA="$(git rev-parse HEAD)"
REMOTE_SHA="$(git rev-parse "${REMOTE}/${BRANCH}")"

if [ "$LOCAL_SHA" = "$REMOTE_SHA" ] && [ "$FORCE_DEPLOY" -ne 1 ]; then
  # Still check if GitHub Actions finished publishing a newer signed APK (zero-downtime atomic swap)
  sync_latest_apk_from_github || true
  exit 0
fi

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

# Build & deploy Tarteel static website (tarteel-web:18430)
if [ -f "$REPO_ROOT/website/docker-compose.yml" ]; then
  log "Updating tarteel-web container..."
  (cd "$REPO_ROOT/website" && docker compose up -d --build)
fi

# Sync latest signed APK into website downloads folder
sync_latest_apk_from_github || true

# Explicitly disable maintenance right after healthy deployment
cleanup_maintenance
log "Auto-deploy completed successfully at $(git -C "$REPO_ROOT" rev-parse --short HEAD)."
