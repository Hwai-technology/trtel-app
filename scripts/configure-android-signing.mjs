import fs from "node:fs";
import path from "node:path";

const buildGradlePath = path.resolve("android/app/build.gradle");
if (!fs.existsSync(buildGradlePath)) {
  throw new Error(`File not found: ${buildGradlePath}`);
}

let src = fs.readFileSync(buildGradlePath, "utf8");

if (!src.includes("signingConfigs.release")) {
  const releaseSigningBlock = [
    "",
    "        release {",
    '            def keystorePropertiesFile = rootProject.file("keystore.properties")',
    "            if (keystorePropertiesFile.exists()) {",
    "                def keystoreProps = new Properties()",
    "                keystoreProps.load(new FileInputStream(keystorePropertiesFile))",
    '                storeFile file(keystoreProps["storeFile"])',
    '                storePassword keystoreProps["storePassword"]',
    '                keyAlias keystoreProps["keyAlias"]',
    '                keyPassword keystoreProps["keyPassword"]',
    "            }",
    "        }",
  ].join("\n");

  src = src.replace(
    /(signingConfigs\s*\{\s*debug\s*\{[\s\S]*?\})/,
    `$1${releaseSigningBlock}`,
  );
  src = src.replace(
    /(release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
    "$1signingConfig signingConfigs.release",
  );
  fs.writeFileSync(buildGradlePath, src, "utf8");
  console.log("[signing] Configured release signingConfig in android/app/build.gradle");
} else {
  console.log("[signing] release signingConfig already configured.");
}
