# Contributing to Tarteel (`trtel-app`)

Thank you for your interest in contributing to **Tarteel**! We welcome bug reports, feature suggestions, documentation improvements, and pull requests.

## Getting Started

1. Fork the repository and clone your fork:
   ```bash
   git clone git@github.com:<your-username>/trtel-app.git
   cd trtel-app
   npm install
   ```
2. Follow [docs/setup.md](docs/setup.md) to configure Java 21 and the Android Emulator.
3. Create a descriptive branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```

## Coding Guidelines

- **TypeScript**: Strict typing — avoid `any`; define interfaces in `src/types/` or inside the relevant feature.
- **Design System**: Always use tokens from `src/constants/` (`COLORS`, `TYPOGRAPHY`, `spacing`, `radius`) and shared primitives in `src/components/ui/`.
- **Routing**: Keep `src/app/` route files thin and place domain UI in `src/components/<domain>/` or `src/features/<feature>/`.
- **RTL & Localization**: Test layouts in Arabic (RTL) and place user-facing strings in `src/i18n/locales/`.

## Commit Messages

Use concise [Conventional Commits](https://www.conventionalcommits.org/):

- `feat: add custom dhikr deletion confirmation`
- `fix: correct mushaf page strip scroll offset in RTL`
- `docs: update Android emulator setup instructions`
- `chore: update GitHub Actions CI workflow`

## Before Opening a Pull Request

Run these checks locally and ensure they pass:

```bash
npx tsc --noEmit
npm run lint
```

Then open a Pull Request using the PR template and attach screenshots for any UI changes.
