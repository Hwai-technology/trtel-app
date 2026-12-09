# Architecture Guide

Tarteel (`trtel-app`) is built with **Expo**, **React Native**, **Expo Router**, and **TypeScript**, organized into a modular, feature-oriented architecture.

## High-Level Directory Structure

```text
trtel-app/
├── .agents/               # AI agent rules and skills
├── .github/               # CI workflows, issue & PR templates
├── assets/                # Expo app icons & splash images
├── docs/                  # Project documentation
├── scripts/               # Helper scripts (Android emulator runner, reset)
├── UI/                    # UI design mockups and reference screens
└── src/
    ├── app/               # Expo Router file-based navigation
    │   ├── (auth)/        # Authentication stack (login, otp)
    │   ├── (tabs)/        # Bottom tab navigator
    │   ├── circle-details/# Circle details dynamic route
    │   ├── joined-circle/ # Joined circle dynamic route
    │   ├── bookmarks.tsx  # Quran bookmarks
    │   ├── circle-requests.tsx
    │   ├── library.tsx    # Quran library
    │   ├── notes.tsx      # Verse notes
    │   └── saved.tsx      # Saved verses
    ├── assets/            # In-app fonts (Tajawal, UthmanicHafs) & images
    ├── components/
    │   ├── azkar/         # Azkar, Dua, and Tasbeeh components
    │   ├── circles/       # Maqraa & Circles components
    │   ├── quran/         # Mushaf, Ayah, Tafsir, Notes, Bookmarks components
    │   └── ui/            # Shared design-system primitives (AppButton, AppCard, etc.)
    ├── constants/         # Theme tokens (colors, typography, spacing, radius, shadows) & static datasets
    ├── context/           # React Context providers backed by AsyncStorage
    ├── features/          # Feature-specific modules
    ├── hooks/             # Reusable custom hooks (e.g. usePersistedState)
    ├── i18n/              # Localization files (ar.json, en.json)
    ├── providers/         # App-level providers
    ├── services/          # External/API service integrations
    ├── types/             # Shared TypeScript interfaces & types
    └── utils/             # Pure utility functions (arabic, array, date)
```

## Navigation (`src/app/`)

Navigation uses **Expo Router** (file-based routing configured via `"main": "expo-router/entry"` in `package.json`):

- Keep route files in `src/app/` thin—delegate UI and business logic to `src/components/`, `src/context/`, and `src/features/`.
- Route groups `(auth)` and `(tabs)` isolate authentication flows from the main application shell.
- Dynamic routes such as `circle-details/[id].tsx` and `joined-circle/[id].tsx` receive typed route parameters (`experiments.typedRoutes: true`).

## State Management (`src/context/`)

Application state is split into focused React Context providers wrapped by `src/components/AppProviders.tsx` and persisted locally via `@react-native-async-storage/async-storage` (using `src/hooks/usePersistedState.ts`):

| Context | Responsibility |
| --- | --- |
| `SettingsContext` | User preferences, typography, and app settings |
| `BookmarksContext` | Quran reading bookmarks |
| `SavedVersesContext` | Saved/favorite Quran verses |
| `NotesContext` | Personal reflections and notes attached to verses |
| `AzkarProgressContext` | Daily Azkar completion counters |
| `CustomAzkarContext` | User-created custom dhikr entries |
| `DuaProgressContext` | Dua reading progress |
| `CircleRequestsContext` | Join requests and state for Maqraa circles |

## Internationalization & RTL

- `supportsRTL: true` is enabled in `app.json`.
- Locale dictionaries live under `src/i18n/locales/` (`ar.json` and `en.json`).
- Arabic text normalization and helpers live in `src/utils/arabic.ts`.
