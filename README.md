# Tarteel (`trtel-app`)

<p align="center">
  <img src="UI/splash-3.png" alt="Tarteel Splash" width="220" />
</p>

<p align="center">
  <strong>A modern Quran, Azkar, Electronic Tasbeeh, and Maqraa (Quran Circles) mobile application built with Expo, React Native, Expo Router, and TypeScript.</strong>
</p>

<p align="center">
  <a href="https://github.com/Hwai-technology/trtel-app/actions/workflows/ci.yml">
    <img src="https://github.com/Hwai-technology/trtel-app/actions/workflows/ci.yml/badge.svg" alt="CI Status" />
  </a>
  <img src="https://img.shields.io/badge/Expo-~58.0-000020?logo=expo&logoColor=white" alt="Expo" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black" alt="React Native" />
  <img src="https://img.shields.io/badge/TypeScript-~6.0-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-047464" alt="MIT License" />
  </a>
</p>

---

## Preview

| Quran Section | Mushaf Reading | Azkar Home |
| :---: | :---: | :---: |
| <img src="UI/quran-section.png" alt="Quran Section" width="240" /> | <img src="UI/surah-page-3.png" alt="Surah Page" width="240" /> | <img src="UI/azkar-home.png" alt="Azkar Home" width="240" /> |

| Electronic Tasbeeh | Maqraa Circles | Settings |
| :---: | :---: | :---: |
| <img src="UI/electronic-tasbeeh.png" alt="Electronic Tasbeeh" width="240" /> | <img src="UI/maqraa-circles.png" alt="Maqraa Circles" width="240" /> | <img src="UI/settings.png" alt="Settings" width="240" /> |

> See all 24 screens in the full [UI Screens Gallery](docs/ui-screens.md).

---

## Features

- **Quran & Mushaf**: Browse Surahs, read with the `UthmanicHafs` script, view Tafsir, adjust font settings, and resume from your last reading position.
- **Personal Library**: Manage Quran bookmarks, saved verses, and personal verse notes persisted locally via `AsyncStorage`.
- **Azkar, Dua & Electronic Tasbeeh**: Morning/evening and categorized Azkar with progress tracking, custom user-defined dhikr, Dua collections, and an interactive electronic Tasbeeh counter.
- **Maqraa (Quran Circles)**: Explore memorization circles, inspect circle details, submit/track join requests, and view joined circles.
- **Authentication & RTL Support**: Login & OTP flows, native Arabic RTL support (`supportsRTL: true`), and `ar`/`en` localization files.

---

## Quick Start

### Prerequisites

- **Node.js** 20+ (22 LTS recommended) & **npm** 10+
- **Java 21** (required for Android tooling)
- **Android SDK & Emulator** (or Xcode for iOS)

### Install & Run

```bash
git clone git@github.com:Hwai-technology/trtel-app.git
cd trtel-app
npm install
```

Run on Android (automatically launches the Android Emulator if not already running):

```bash
npm run android
```

Other targets:

```bash
npm run web          # Start in browser
npm run ios          # Start on iOS Simulator (macOS)
npx expo start -c    # Start Metro with cleared cache
npm run lint         # Run Expo linter
npx tsc --noEmit     # TypeScript type-check
```

For full setup instructions (Java 21, Android SDK, KVM acceleration), see [docs/setup.md](docs/setup.md).

---

## Documentation

| Document | Description |
| --- | --- |
| [Architecture Guide](docs/architecture.md) | Directory layout, Expo Router navigation, React Contexts, and i18n |
| [Local Setup Guide](docs/setup.md) | Environment setup for Android Emulator, Java 21, iOS, and Web |
| [Design System](docs/design-system.md) | Color palette, typography (`Tajawal`, `UthmanicHafs`), and shared UI primitives |
| [UI Screens Gallery](docs/ui-screens.md) | Complete visual catalog of all 24 UI reference screens |
| [Contributing Guide](CONTRIBUTING.md) | How to branch, commit, test, and open Pull Requests |
| [Code of Conduct](CODE_OF_CONDUCT.md) | Community standards and behavior expectations |
| [Security Policy](SECURITY.md) | How to responsibly report security vulnerabilities |
| [Changelog](CHANGELOG.md) | Version history and notable changes |

---

## Project Structure

```text
trtel-app/
├── .agents/        # AI agent rules & skills
├── .github/        # GitHub Actions CI & issue/PR templates
├── docs/           # Architecture, setup, design system, and UI gallery
├── scripts/        # Automation scripts (auto-launching Android emulator)
├── UI/             # English-named UI reference screenshots
└── src/
    ├── app/        # Expo Router screens and layouts
    ├── assets/     # Custom fonts and images
    ├── components/ # Shared UI primitives & feature components (quran, azkar, circles)
    ├── constants/  # Theme tokens & static data
    ├── context/    # Persisted React Context providers
    ├── features/   # Feature modules
    ├── hooks/      # Custom hooks
    ├── i18n/       # Arabic & English locale dictionaries
    └── utils/      # Pure helper functions
```

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
