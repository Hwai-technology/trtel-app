---
description: Workspace instructions for AI agents working on Tarteel (trtel-app).
---

# Tarteel (`trtel-app`) — Agent Guidelines

- **Stack**: Expo (~58), React Native (0.88), Expo Router (`src/app/`), TypeScript (~6.0), AsyncStorage persistence.
- **Architecture**: Keep `src/app/` route files thin; put reusable UI primitives in `src/components/ui/`, domain components in `src/components/{quran,azkar,circles}/`, state in `src/context/`, tokens/datasets in `src/constants/`, and pure helpers in `src/utils/`.
- **Design System**: Always use `COLORS`, `TYPOGRAPHY`, `spacing`, `radius`, and `shadows` from `src/constants/`. Never hardcode brand colors or font family names.
- **RTL & Fonts**: The app has `supportsRTL: true`. Use `Tajawal-*` for UI text and `Uthmanic` for Quran verses. Keep user-facing strings ready for `src/i18n/locales/{ar,en}.json`.
- **Android Tooling**: Use **Java 21** (`/usr/lib/jvm/java-21-temurin-jdk`) and `npm run android` (which auto-starts `Pixel_8_API_36` via `scripts/run-android.sh`).
- **Verification**: Run `npx tsc --noEmit` before finishing code changes. Keep `UI/` filenames in English kebab-case.
