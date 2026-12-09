---
description: Coding, architecture, design-system, and RTL rules for Tarteel (trtel-app).
---

# Tarteel Project Standards

## 1. File & Folder Placement
- **Routes (`src/app/`)**: Define navigation screens and layouts only. Avoid placing heavy business logic or large subcomponents directly inside route files.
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
