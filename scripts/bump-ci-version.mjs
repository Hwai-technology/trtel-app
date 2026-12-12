#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

/**
 * Automatically bumps `expo.version` (major.minor.<patch>) and `expo.android.versionCode`
 * inside the CI runner's working copy of `app.json` before `expo prebuild`, without committing
 * back to Git (zero infinite CI loops, zero merge conflicts, strictly monotonic Android upgrades).
 * Also enforces `releasePolicy.minVersion` and `releasePolicy.forceUpdate = true` so older APKs
 * are always prompted/blocked when a newer release is published.
 */
const runNumber = Number.parseInt(process.env.GITHUB_RUN_NUMBER || "", 10);
if (!Number.isFinite(runNumber) || runNumber < 1) {
  console.log("[bump-ci-version] GITHUB_RUN_NUMBER not set — keeping app.json version unchanged.");
  process.exit(0);
}

const appJsonPath = path.resolve(process.cwd(), "app.json");
const raw = fs.readFileSync(appJsonPath, "utf8");
const config = JSON.parse(raw);

if (!config.expo || typeof config.expo !== "object") {
  throw new Error("Invalid app.json: missing expo object");
}

const baseVersion = String(config.expo.version || "1.0.0");
const [majorRaw = "1", minorRaw = "0", patchRaw = "0"] = baseVersion.split(".");
const major = Number.parseInt(majorRaw, 10) || 1;
const minor = Number.parseInt(minorRaw, 10) || 0;
const currentPatch = Number.parseInt(patchRaw, 10) || 0;

const nextPatch = Math.max(runNumber, currentPatch + 1);
const nextVersion = `${major}.${minor}.${nextPatch}`;
const prevVersionCode = Number.parseInt(
  String(config.expo.android?.versionCode ?? 1),
  10,
);
const nextVersionCode = Math.max(
  Number.isFinite(prevVersionCode) ? prevVersionCode : 1,
  nextPatch,
);

config.expo.version = nextVersion;
config.expo.android = {
  ...(config.expo.android || {}),
  versionCode: nextVersionCode,
};
config.expo.extra = {
  ...(config.expo.extra || {}),
  releasePolicy: {
    ...(config.expo.extra?.releasePolicy || {}),
    minVersion: nextVersion,
    forceUpdate: true,
  },
};

fs.writeFileSync(appJsonPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
console.log(
  `[bump-ci-version] Updated CI build -> version=${nextVersion}, android.versionCode=${nextVersionCode}, forceUpdate=true`,
);
