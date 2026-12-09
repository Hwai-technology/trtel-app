---
name: run-android-emulator
description: >-
  Run, restart, or troubleshoot Tarteel (trtel-app) on the local Android Emulator
  using Java 21 and Android SDK. Use when asked to boot the emulator, launch the
  app on Android, or debug adb/emulator/Expo connection issues.
---

# Run Android Emulator

## Steps

1. **Launch via project script (recommended)**:
   ```bash
   npm run android
   ```
   This invokes `scripts/run-android.sh`, which configures `JAVA_HOME` (Java 21) and `ANDROID_HOME`, starts `Pixel_8_API_36` if no device is running, waits for `sys.boot_completed=1`, and runs `npx expo start --android`.

2. **Use a different AVD (optional)**:
   ```bash
   AVD_NAME=<avd_name> npm run android
   ```

3. **Troubleshooting**:
   - Check connected devices: `adb devices`
   - Check emulator boot logs: `cat /tmp/android-emulator.log`
   - Verify KVM acceleration: `emulator -accel-check`
   - Clear Metro bundler cache: `npx expo start -c`
   - Verify Java 21: `java -version` (must be 21.x LTS)
