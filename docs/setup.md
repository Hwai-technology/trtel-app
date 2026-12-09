# Local Development Setup

This guide covers setting up your local environment to run **Tarteel (`trtel-app`)** on Android Emulator, iOS Simulator, or Web.

## Prerequisites

- **Node.js**: v20+ (v22 LTS recommended)
- **npm**: v10+
- **Java**: JDK 21 LTS (Temurin 21 or OpenJDK 21) — required for Android tooling and Gradle
- **Android SDK & Emulator**: `platform-tools`, `emulator`, `platforms;android-36`, `build-tools;36.0.0`, and an x86_64 system image (e.g. `Pixel_8_API_36`)
- **Hardware Acceleration**: KVM on Linux (`/dev/kvm`), HVF on macOS, or WHPX on Windows

## Environment Variables (Linux / macOS)

Add the following to `~/.bashrc` or `~/.zshrc`:

```bash
# Java 21
export JAVA_HOME=/usr/lib/jvm/java-21-temurin-jdk
export PATH="$JAVA_HOME/bin:$PATH"

# Android SDK
export ANDROID_HOME="$HOME/Android/Sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
```

Reload your shell:

```bash
source ~/.bashrc
```

## Installing Dependencies

```bash
git clone git@github.com:Hwai-technology/trtel-app.git
cd trtel-app
npm install
```

## Running the App

### Android (Automatic Emulator Launch)

```bash
npm run android
```

This runs `scripts/run-android.sh`, which:
1. Configures `JAVA_HOME` and `ANDROID_HOME` automatically.
2. Checks `adb devices` to see if an emulator or physical device is already connected.
3. If none is running, starts `Pixel_8_API_36` (override with `AVD_NAME=<your-avd> npm run android`), waits for boot completion, and launches Expo (`npx expo start --android`).

### Web

```bash
npm run web
```

### iOS (macOS only)

```bash
npm run ios
```

### Metro Bundler Only (with Cache Clear)

```bash
npx expo start -c
```

## Useful Diagnostics

```bash
# Check Expo project health
npx expo-doctor

# TypeScript type checking
npx tsc --noEmit

# Lint the codebase
npm run lint

# List available Android emulators
emulator -list-avds
```
