const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: [
      ".agents/**",
      ".expo/**",
      "android/**",
      "backend/**",
      "dist/**",
      "ios/**",
      "output/**",
      "plugins/**",
      "scripts/**",
      "website/**",
    ],
  },
  {
    rules: {
      // TypeScript (`tsc --noEmit`) validates namespace exports accurately across Expo ESM barrels.
      "import/namespace": "off",
      // Standard React Native patterns (Animated.Value refs & async useEffect data loaders)
      // trigger false positives under React Compiler v7 strict rules.
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
    },
  },
]);
