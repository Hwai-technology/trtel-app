---
name: release-and-docs
description: >-
  Prepare Tarteel (trtel-app) for a commit, pull request, or release by running
  validation checks and updating CHANGELOG.md and docs/. Use before pushing
  major changes or tagging a release.
---

# Release & Documentation Checklist

## Steps

1. **Run Local Validation**:
   ```bash
   bash -n scripts/run-android.sh
   npx tsc --noEmit
   npx expo config --type public > /dev/null
   npm run lint
   ```

2. **Check Assets & Naming**:
   - Ensure any new screenshots in `UI/` use lowercase English kebab-case (no spaces or Arabic characters).
   - Add new screens to `docs/ui-screens.md` (and `README.md` if it is a flagship screen).

3. **Update Documentation**:
   - Record notable changes under `[Unreleased]` in `CHANGELOG.md`.
   - Update `docs/architecture.md` or `docs/setup.md` if routes, contexts, or setup steps changed.
