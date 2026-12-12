#!/usr/bin/env bash
set -euo pipefail

# Atomically syncs the latest signed Android APK + release.json from GitHub Release 'latest'
# into <repo-root>/output/ so https://trtel.orivex.eu/downloads/tarteel-latest.apk stays live
# automatically with zero manual copying and full SHA-256 anti-loop verification.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT_DIR="$ROOT_DIR/output"
REMOTE="${GIT_REMOTE:-origin}"
FAILED_SHA_FILE="${FAILED_SHA_FILE:-/tmp/tarteel-apk-failed.sha}"

mkdir -p "$OUTPUT_DIR"

# If Docker previously auto-created output/ as root:root, fix ownership or report clearly
if [ ! -w "$OUTPUT_DIR" ]; then
  if command -v sudo >/dev/null 2>&1 && sudo -n true 2>/dev/null; then
    sudo chown -R "$(id -u):$(id -g)" "$OUTPUT_DIR"
  else
    echo "[apk-sync] ERROR: '$OUTPUT_DIR' is not writable by $(id -un) (likely created by Docker as root)." >&2
    echo "[apk-sync] Fix once with: sudo chown -R \$(id -u):\$(id -g) \"$OUTPUT_DIR\"" >&2
    exit 1
  fi
fi

remote_url="$(git -C "$ROOT_DIR" remote get-url "$REMOTE" 2>/dev/null || true)"
repo_slug="$(printf '%s' "$remote_url" | sed -E 's#^(git@github\.com:|https://github\.com/)##; s#\.git$##')"
if [ -z "$repo_slug" ] || [[ "$repo_slug" != */* ]]; then
  echo "[apk-sync] Skipping: Git remote is not a GitHub repository."
  exit 0
fi

base_url="https://github.com/${repo_slug}/releases/download/latest"
auth_args=()
if [ -n "${GITHUB_TOKEN:-}" ]; then
  auth_args=(-H "Authorization: Bearer ${GITHUB_TOKEN}")
fi

cache_bust="$(date +%s)"
tmp_meta="$OUTPUT_DIR/.release.json.tmp"
http_code="$(curl -sSL -w '%{http_code}' "${auth_args[@]}" "${base_url}/release.json?ts=${cache_bust}" -o "$tmp_meta" || echo "000")"
if [ "$http_code" != "200" ]; then
  rm -f "$tmp_meta"
  echo "[apk-sync] Release feed unavailable (HTTP ${http_code}) for ${repo_slug}@latest — keeping existing local output/."
  exit 0
fi

remote_sha="$(grep -oE '"sha256"\s*:\s*"[0-9a-f]+"' "$tmp_meta" | head -n 1 | cut -d'"' -f4 || true)"
local_sha=""
if [ -f "$OUTPUT_DIR/release.json" ]; then
  local_sha="$(grep -oE '"sha256"\s*:\s*"[0-9a-f]+"' "$OUTPUT_DIR/release.json" | head -n 1 | cut -d'"' -f4 || true)"
fi

if [ -z "$remote_sha" ]; then
  rm -f "$tmp_meta"
  exit 0
fi

if [ "$remote_sha" = "$local_sha" ] && [ -f "$OUTPUT_DIR/tarteel-latest.apk" ]; then
  rm -f "$tmp_meta"
  echo "[apk-sync] Local signed APK is already up-to-date (sha256: ${local_sha:0:12}...)."
  exit 0
fi

if [ -f "$FAILED_SHA_FILE" ] && [ "$(cat "$FAILED_SHA_FILE" 2>/dev/null || true)" = "$remote_sha" ]; then
  rm -f "$tmp_meta"
  echo "[apk-sync] Skipping previously corrupted SHA ${remote_sha:0:12}... until a new release is published."
  exit 0
fi

tmp_apk="$OUTPUT_DIR/.tarteel-latest.apk.tmp"
echo "[apk-sync] Downloading latest signed APK from ${repo_slug} (release: latest)..."
if curl -fsSL "${auth_args[@]}" "${base_url}/tarteel-latest.apk?ts=${cache_bust}" -o "$tmp_apk"; then
  actual_sha="$(sha256sum "$tmp_apk" | awk '{print $1}')"
  if [ "$actual_sha" != "$remote_sha" ]; then
    echo "[apk-sync] ERROR: SHA-256 mismatch (expected ${remote_sha}, got ${actual_sha})." >&2
    printf '%s\n' "$remote_sha" > "$FAILED_SHA_FILE"
    rm -f "$tmp_apk" "$tmp_meta"
    exit 1
  fi
  rm -f "$FAILED_SHA_FILE"
  chmod 644 "$tmp_apk" "$tmp_meta"
  mv -f "$tmp_apk" "$OUTPUT_DIR/tarteel-latest.apk"
  mv -f "$tmp_meta" "$OUTPUT_DIR/release.json"
  echo "[apk-sync] Synced signed APK -> $OUTPUT_DIR/tarteel-latest.apk (sha256: ${actual_sha:0:12}...)."
else
  rm -f "$tmp_apk" "$tmp_meta"
  echo "[apk-sync] Warning: Failed to download tarteel-latest.apk from ${base_url}." >&2
  exit 1
fi
