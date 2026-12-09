# Changelog

All notable changes to **Tarteel (`trtel-app`)** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Automatic Android Emulator launcher script (`scripts/run-android.sh`) wired to `npm run android`.
- Comprehensive documentation under `docs/` (Architecture, Setup, Design System, UI Screens Gallery).
- Standard open-source repository files (`LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`).
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) and Issue/PR templates.
- Workspace AI agent customizations under `.agents/` (`rules`, `skills`) and `AGENTS.md`.

### Changed
- Renamed all UI reference screenshots in `UI/` to consistent English kebab-case filenames.
- Updated `README.md` with project overview, embedded UI screenshots, badges, and documentation links.

## [1.0.0] - 2026-12-09

### Added
- Initial Expo Router + TypeScript setup for Tarteel (`trtel-app`).
- Quran reading (Mushaf, Tafsir, Bookmarks, Saved Verses, Notes).
- Azkar, Dua, Custom Dhikr, and Electronic Tasbeeh modules.
- Maqraa (Quran Circles) exploration, details, joined circles, and join requests.
- Authentication flow (Login & OTP) and Arabic/English locale scaffolding.
