const { withAndroidStyles } = require("expo/config-plugins");

/**
 * Prevents Xiaomi MIUI / HyperOS (MiSans) and similar Android OEM theme fonts
 * from overriding default TextAppearance metrics and clipping Arabic custom fonts
 * (like Tajawal) inside React Native Fabric StaticLayout.
 */
module.exports = function withAndroidArabicTextFix(config) {
  return withAndroidStyles(config, (mod) => {
    const styles = mod.modResults.resources.style || [];
    const appTheme = styles.find((s) => s.$?.name === "AppTheme");
    if (appTheme) {
      appTheme.item = appTheme.item || [];
      const ensureItem = (name, value) => {
        const existing = appTheme.item.find((i) => i.$?.name === name);
        if (existing) {
          existing._ = value;
        } else {
          appTheme.item.push({ $: { name }, _: value });
        }
      };
      ensureItem("android:fontFamily", "sans-serif");
      ensureItem("fontFamily", "sans-serif");
    }
    return mod;
  });
};
