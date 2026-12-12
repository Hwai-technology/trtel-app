const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

// Ensure eslint-plugin-import resolves eslint-import-resolver-typescript and
// @typescript-eslint/parser cleanly even when npm nests them under
// eslint-config-expo/node_modules/.
const expoConfigPaths = [require.resolve("eslint-config-expo")];
const tsResolverPath = require.resolve("eslint-import-resolver-typescript", {
  paths: expoConfigPaths,
});
const tsParserPath = require.resolve("@typescript-eslint/parser", {
  paths: expoConfigPaths,
});

const normalizedExpoConfig = expoConfig.map((entry) => {
  if (!entry?.settings) return entry;
  let nextSettings = entry.settings;

  const resolver = nextSettings["import/resolver"];
  if (resolver && typeof resolver === "object" && "typescript" in resolver) {
    const { typescript: tsConfig, ...restResolvers } = resolver;
    nextSettings = {
      ...nextSettings,
      "import/resolver": {
        ...restResolvers,
        [tsResolverPath]: tsConfig,
      },
    };
  }

  const parsers = nextSettings["import/parsers"];
  if (
    parsers &&
    typeof parsers === "object" &&
    "@typescript-eslint/parser" in parsers
  ) {
    const { "@typescript-eslint/parser": tsParserExts, ...restParsers } =
      parsers;
    nextSettings = {
      ...nextSettings,
      "import/parsers": {
        ...restParsers,
        [tsParserPath]: tsParserExts,
      },
    };
  }

  return nextSettings === entry.settings
    ? entry
    : { ...entry, settings: nextSettings };
});

module.exports = defineConfig([
  normalizedExpoConfig,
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
