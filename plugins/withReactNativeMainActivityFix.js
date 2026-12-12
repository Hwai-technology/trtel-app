const { withMainActivity } = require("expo/config-plugins");

/**
 * React Native 0.89 removed `DefaultNewArchitectureEntryPoint.fabricEnabled`
 * because Fabric is unconditionally enabled. Expo's default prebuild template
 * may still emit `fabricEnabled` in `MainActivity.kt`, causing
 * `:app:compileReleaseKotlin` to fail in clean CI builds.
 *
 * This config plugin strips the removed import and constructor argument
 * idempotently on every `expo prebuild`.
 */
function patchMainActivityContents(contents) {
  let next = contents.replace(
    /^\s*import\s+com\.facebook\.react\.defaults\.DefaultNewArchitectureEntryPoint\.fabricEnabled\s*\r?\n/gm,
    "",
  );
  next = next.replace(
    /(DefaultReactActivityDelegate\s*\(\s*this\s*,\s*mainComponentName)\s*,\s*fabricEnabled(\s*\))/g,
    "$1$2",
  );
  return next;
}

module.exports = function withReactNativeMainActivityFix(config) {
  return withMainActivity(config, (mod) => {
    mod.modResults.contents = patchMainActivityContents(
      mod.modResults.contents,
    );
    return mod;
  });
};

module.exports.patchMainActivityContents = patchMainActivityContents;
