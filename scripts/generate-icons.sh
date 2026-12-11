#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SRC_ICON="$ROOT_DIR/assets/images/icon.png"
SRC_FG="$ROOT_DIR/assets/images/android-icon-foreground.png"
SRC_BG="$ROOT_DIR/assets/images/android-icon-background.png"
SRC_MONO="$ROOT_DIR/assets/images/android-icon-monochrome.png"
SRC_SPLASH="$ROOT_DIR/assets/images/splash-icon-dark.png"

if ! command -v convert >/dev/null 2>&1; then
  echo "[icons] ImageMagick 'convert' is required."
  exit 1
fi

echo "[icons] Generating unified Web / Expo / Notification icons..."
mkdir -p "$ROOT_DIR/public"

convert "$SRC_ICON" -resize 64x64 "$ROOT_DIR/assets/images/favicon.png"
convert "$SRC_ICON" -define icon:auto-resize=16,32,48 "$ROOT_DIR/public/favicon.ico"
convert "$SRC_ICON" -resize 180x180 "$ROOT_DIR/public/apple-touch-icon.png"
convert "$SRC_ICON" -resize 192x192 "$ROOT_DIR/public/icon-192.png"
convert "$SRC_ICON" -resize 512x512 "$ROOT_DIR/public/icon-512.png"

# Crisp white silhouette on transparent background for Android notification bar
convert "$SRC_MONO" -resize 96x96 -fill white -colorize 100 "$ROOT_DIR/assets/images/notification-icon.png"

RES_DIR="$ROOT_DIR/android/app/src/main/res"
if [ -d "$RES_DIR" ]; then
  echo "[icons] Generating all Android mipmap & drawable densities..."

  declare -A LAUNCHER_SIZES=( [mdpi]=48 [hdpi]=72 [xhdpi]=96 [xxhdpi]=144 [xxxhdpi]=192 )
  declare -A ADAPTIVE_SIZES=( [mdpi]=108 [hdpi]=162 [xhdpi]=216 [xxhdpi]=324 [xxxhdpi]=432 )
  declare -A NOTIF_SIZES=( [mdpi]=24 [hdpi]=36 [xhdpi]=48 [xxhdpi]=72 [xxxhdpi]=96 )
  declare -A SPLASH_SIZES=( [mdpi]=200 [hdpi]=300 [xhdpi]=400 [xxhdpi]=600 [xxxhdpi]=800 )

  for density in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
    lsz="${LAUNCHER_SIZES[$density]}"
    asz="${ADAPTIVE_SIZES[$density]}"
    nsz="${NOTIF_SIZES[$density]}"
    ssz="${SPLASH_SIZES[$density]}"

    mkdir -p "$RES_DIR/mipmap-${density}" "$RES_DIR/drawable-${density}" "$RES_DIR/drawable-night-${density}"

    # Square & round launcher icons
    convert "$SRC_ICON" -resize "${lsz}x${lsz}" "$RES_DIR/mipmap-${density}/ic_launcher.webp"
    convert "$SRC_ICON" -resize "${lsz}x${lsz}" \
      \( +clone -alpha extract -draw "fill black polygon 0,0 0,${lsz} ${lsz},${lsz} ${lsz},0 fill white circle $((lsz/2)),$((lsz/2)) $((lsz/2)),0" \) \
      -alpha off -compose CopyOpacity -composite \
      "$RES_DIR/mipmap-${density}/ic_launcher_round.webp"

    # Adaptive icon layers (foreground, background, monochrome)
    convert "$SRC_FG" -resize "${asz}x${asz}" "$RES_DIR/mipmap-${density}/ic_launcher_foreground.webp"
    convert "$SRC_BG" -resize "${asz}x${asz}" "$RES_DIR/mipmap-${density}/ic_launcher_background.webp"
    convert "$SRC_MONO" -resize "${asz}x${asz}" "$RES_DIR/mipmap-${density}/ic_launcher_monochrome.webp"

    # Notification & Splash icons
    convert "$ROOT_DIR/assets/images/notification-icon.png" -resize "${nsz}x${nsz}" "$RES_DIR/drawable-${density}/notification_icon.png"
    convert "$SRC_SPLASH" -resize "${ssz}x${ssz}" "$RES_DIR/drawable-${density}/splashscreen_logo.png"
    convert "$SRC_SPLASH" -resize "${ssz}x${ssz}" "$RES_DIR/drawable-night-${density}/splashscreen_logo.png"
  done
fi

echo "[icons] All icon sizes generated and unified successfully!"
