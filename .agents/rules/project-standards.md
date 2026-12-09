---
description: Coding, architecture, design-system, and RTL rules for Tarteel (trtel-app).
---

# Tarteel Project Standards

## 1. File & Folder Placement
- **Routes (`src/app/`)**: Keep Expo Router route files thin (1-line re-exports from `src/pages/<page>/` for complex screens).
- **Pages (`src/pages/<page>/`)**: Each page has its own folder split cleanly into 3 concerns: `index.tsx` (UI), `helpers.ts` (logic/helpers), and `styles.ts` (StyleSheet).
- **Strict 300-Line Clean Code Rule**: No `.ts` or `.tsx` file under `src/` should exceed **300 lines** — extract subcomponents, helpers, or styles cleanly whenever a file approaches the limit.
- **Shared UI (`src/components/ui/`)**: Reuse existing primitives (`AppButton`, `AppCard`, `AppBar`, `AppInput`, `AppModal`, `AppBottomSheet`, etc.) before creating new ones.
- **Domain Components (`src/components/{quran,azkar,circles}/`)**: Group domain-specific UI under its corresponding folder.
- **State (`src/context/`)**: Use `usePersistedState` (`src/hooks/usePersistedState.ts`) for local state that must survive app restarts.

## 2. Design Tokens & Styling
- Import colors exclusively from `src/constants/colors.ts` (`COLORS`).
- Import font families and sizes from `src/constants/typography.ts` (`TYPOGRAPHY`).
- Respect Arabic RTL layout (`supportsRTL: true`): avoid asymmetric hardcoded `left`/`right` margins where logical properties (`marginStart`/`marginEnd` or RTL-aware flex) should be used.

## 3. TypeScript & Code Quality
- Keep `npx tsc --noEmit` passing with zero errors.
- Avoid `any`; define explicit prop interfaces and shared types under `src/types/`.
- Name all asset files (including `UI/` screenshots) in lowercase English kebab-case without spaces.
