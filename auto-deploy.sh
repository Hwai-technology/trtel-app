#!/usr/bin/env bash
set -euo pipefail

# Unified Root Auto-Deploy Script for Tarteel (Backend + Website + Signed APK Sync)
# Checks Git (origin/main) every 2 minutes via cron, updates whichever stack changed
# (backend/, website/, or both), shows Orivex Maintenance page during updates, and
# atomically syncs the latest signed APK from GitHub Release 'latest'.

export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:${PATH:-}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCRIPT_PATH="$ROOT_DIR/$(basename "${BASH_SOURCE[0]}")"
BACKEND_DIR="$ROOT_DIR/backend"
WEBSITE_DIR="$ROOT_DIR/website"

BRANCH="${GIT_BRANCH:-main}"
REMOTE="${GIT_REMOTE:-origin}"
LOCK_FILE="${LOCK_FILE:-/tmp/tarteel-auto-deploy.lock}"
LOG_FILE="${LOG_FILE:-/tmp/tarteel-auto-deploy.log}"
MAINTENANCE_FLAG="${MAINTENANCE_FLAG:-/srv/docker/caddy/maintenance/tarteel.updating.flag}"
FORCE_DEPLOY=0

usage() {
  cat <<EOF
Usage: ./auto-deploy.sh [options]

Unified auto-deployer at the root of trtel-app:
  - Checks Git (${REMOTE}/${BRANCH}) for new commits
  - Enables instant Orivex maintenance page ONLY while rebuilding backend or website
  - Rebuilds tarteel-backend if backend/ changed
  - Rebuilds tarteel-web if website/ changed
  - Atomically syncs the latest signed APK + release.json from GitHub Release 'latest'

Options:
  --install-cron     Install a 2-minute cron job (*/2 * * * *) and clean up any legacy backend cron
  --uninstall-cron   Remove the auto-deploy cron job
  --force            Force rebuild of both backend & website + sync APK even if Git has no changes
  -h, --help         Show this help message
EOF
}

install_cron() {
  local cron_line="*/2 * * * * ${SCRIPT_PATH} >> ${LOG_FILE} 2>&1"
  local existing cleaned
  existing="$(crontab -l 2>/dev/null || true)"
  # Remove any older backend/auto-deploy.sh or duplicate root auto-deploy.sh entry
  cleaned="$(printf '%s\n' "$existing" | grep -Fv "trtel-app/backend/auto-deploy.sh" | grep -Fv "$SCRIPT_PATH" | sed '/^$/d' || true)"
  (
    [ -n "$cleaned" ] && printf '%s\n' "$cleaned"
    printf '%s\n' "$cron_line"
  ) | crontab -
  echo "[auto-deploy] Installed unified 2-minute cron job:"
  echo "  $cron_line"
  echo "[auto-deploy] View logs anytime with: tail -f ${LOG_FILE}"
}

uninstall_cron() {
  local existing cleaned
  existing="$(crontab -l 2>/dev/null || true)"
  cleaned="$(printf '%s\n' "$existing" | grep -Fv "trtel-app/backend/auto-deploy.sh" | grep -Fv "$SCRIPT_PATH" || true)"
  printf '%s\n' "$cleaned" | crontab -
  echo "[auto-deploy] Removed Tarteel auto-deploy cron job."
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

exec 200>"$LOCK_FILE"
if ! flock -n 200; then
  exit 0
fi

cd "$ROOT_DIR"

log() {
  printf '[auto-deploy %s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"
}

sync_latest_apk_from_github() {
  local output_dir="$ROOT_DIR/output"
  mkdir -p "$output_dir"

  local remote_url repo_slug
  remote_url="$(git -C "$ROOT_DIR" remote get-url "$REMOTE" 2>/dev/null || true)"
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

  local remote_sha local_sha failed_sha_file="/tmp/tarteel-apk-failed.sha"
  remote_sha="$(grep -oE '"sha256"\s*:\s*"[0-9a-f]+"' "$tmp_meta" | head -n 1 | cut -d'"' -f4 || true)"
  local_sha="$( [ -f "$output_dir/release.json" ] && grep -oE '"sha256"\s*:\s*"[0-9a-f]+"' "$output_dir/release.json" | head -n 1 | cut -d'"' -f4 || true )"

  if [ -z "$remote_sha" ]; then
    rm -f "$tmp_meta"
    return 0
  fi
  if [ "$remote_sha" = "$local_sha" ] && [ -f "$output_dir/tarteel-latest.apk" ]; then
    rm -f "$tmp_meta"
    return 0
  fi
  if [ -f "$failed_sha_file" ] && [ "$(cat "$failed_sha_file" 2>/dev/null || true)" = "$remote_sha" ]; then
    rm -f "$tmp_meta"
    return 0
  fi

  local tmp_apk="$output_dir/.tarteel-latest.apk.tmp"
  log "Downloading latest signed APK from GitHub Release (${repo_slug}@latest)..."
  if curl -fsSL "${auth_args[@]}" "${base_url}/tarteel-latest.apk" -o "$tmp_apk"; then
    local actual_sha
    actual_sha="$(sha256sum "$tmp_apk" | awk '{print $1}')"
    if [ "$actual_sha" != "$remote_sha" ]; then
      log "ERROR: Downloaded APK SHA-256 mismatch — recording failed SHA to prevent retry loop."
      printf '%s\n' "$remote_sha" > "$failed_sha_file"
      rm -f "$tmp_apk" "$tmp_meta"
      return 1
    fi
    rm -f "$failed_sha_file"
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

CHANGED_FILES=""
if [ "$LOCAL_SHA" != "$REMOTE_SHA" ]; then
  CHANGED_FILES="$(git diff --name-only "$LOCAL_SHA" "$REMOTE_SHA")"
fi

NEED_BACKEND=0
NEED_WEBSITE=0
if [ "$FORCE_DEPLOY" -eq 1 ]; then
  NEED_BACKEND=1
  NEED_WEBSITE=1
else
  if printf '%s\n' "$CHANGED_FILES" | grep -q '^backend/'; then
    NEED_BACKEND=1
  fi
  if printf '%s\n' "$CHANGED_FILES" | grep -q '^website/'; then
    NEED_WEBSITE=1
  fi
fi

if [ "$NEED_BACKEND" -eq 1 ] || [ "$NEED_WEBSITE" -eq 1 ]; then
  MAINT_DIR="$(dirname "$MAINTENANCE_FLAG")"
  if [ -d "$MAINT_DIR" ]; then
    printf 'updating %s -> %s at %s\n' "${LOCAL_SHA:0:7}" "${REMOTE_SHA:0:7}" "$(date -Iseconds)" > "$MAINTENANCE_FLAG"
    MAINT_ENABLED=1
    log "Maintenance mode enabled ($MAINTENANCE_FLAG)."
  else
    log "Warning: maintenance directory '$MAINT_DIR' not found — continuing without maintenance flag."
  fi
fi

if [ "$LOCAL_SHA" != "$REMOTE_SHA" ]; then
  log "Pulling latest ${REMOTE}/${BRANCH}..."
  git pull --ff-only "$REMOTE" "$BRANCH"
fi

if [ "$NEED_BACKEND" -eq 1 ]; then
  log "backend/ changed — deploying tarteel-backend..."
  chmod +x "$BACKEND_DIR/deploy.sh"
  "$BACKEND_DIR/deploy.sh"
else
  log "No changes in backend/ — skipping backend rebuild."
fi

if [ "$NEED_WEBSITE" -eq 1 ] && [ -f "$WEBSITE_DIR/docker-compose.yml" ]; then
  log "website/ changed — deploying tarteel-web..."
  (cd "$WEBSITE_DIR" && docker compose up -d --build)
else
  log "No changes in website/ — skipping website rebuild."
fi

sync_latest_apk_from_github || true

cleanup_maintenance
log "Unified auto-deploy completed at $(git -C "$ROOT_DIR" rev-parse --short HEAD)."
