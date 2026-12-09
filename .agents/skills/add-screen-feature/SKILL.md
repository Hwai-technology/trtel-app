---
name: add-screen-feature
description: >-
  Add a new screen or feature to Tarteel (trtel-app) following Expo Router,
  design system, RTL, and persisted context conventions. Use when creating a new
  route, modal, or domain feature.
---

# Add a Screen or Feature

## Steps

1. **Check Design Reference**:
   Inspect matching reference screens in `UI/` and `docs/ui-screens.md` before coding.

2. **Create Domain Components**:
   - Add domain UI components under `src/components/<domain>/` (`quran`, `azkar`, or `circles`).
   - Reuse primitives from `src/components/ui/` and tokens from `src/constants/` (`COLORS`, `TYPOGRAPHY`, `spacing`, `radius`).

3. **Wire State (if persisted)**:
   - Add or extend a context in `src/context/` using `usePersistedState` and register it in `src/components/AppProviders.tsx`.

4. **Add Expo Router Route**:
   - Create a thin route file in `src/app/` (or `src/app/(tabs)/` or `src/app/(auth)/`).
   - Add translation keys to `src/i18n/locales/ar.json` and `src/i18n/locales/en.json`.

5. **Verify**:
   ```bash
   npx tsc --noEmit
   npm run lint
   ```
