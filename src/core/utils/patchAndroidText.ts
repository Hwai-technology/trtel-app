import React from "react";
import {
  Platform,
  StyleSheet,
  type TextProps,
  type TextStyle,
} from "react-native";

/**
 * Global Android Fabric Text safeguard for Arabic custom fonts (Tajawal / Uthmanic):
 * - Works on React Native 0.88 / React 19 (where `Text` is a function component
 *   exported via a configurable getter on `react-native`) as well as legacy
 *   forwardRef `Text.render`.
 * - Sets `textBreakStrategy="simple"` and `android_hyphenationFrequency="none"`
 *   so short Arabic phrases inside pills, chips, badges, and buttons do not
 *   wrap prematurely.
 * - Caps extreme system font scaling (`maxFontSizeMultiplier={1.15}`) to keep
 *   single-line buttons/pills readable without overflowing their containers.
 * - Ensures Tajawal text has sufficient vertical room (`lineHeight >= 1.5 * fontSize`
 *   and `includeFontPadding: true`), matching Tajawal's OS/2 winAscent + winDescent
 *   ratio (~1.48) so ascenders/descenders never clip vertically.
 */
let patched = false;

type TextComponentWithRef = React.ComponentType<
  TextProps & { ref?: React.Ref<unknown> }
> & {
  render?: (
    props: TextProps & { ref?: React.Ref<unknown> },
    ...rest: unknown[]
  ) => unknown;
  displayName?: string;
};

function normalizeAndroidTextStyle(
  rawStyle: TextProps["style"],
): TextProps["style"] {
  if (!rawStyle) return rawStyle;
  const flat = StyleSheet.flatten(rawStyle) as TextStyle | undefined;
  if (!flat) return rawStyle;

  const fontFamily = flat.fontFamily;
  const isTajawal =
    typeof fontFamily === "string" && fontFamily.startsWith("Tajawal");
  if (!isTajawal) return rawStyle;

  const fontSize = typeof flat.fontSize === "number" ? flat.fontSize : 14;
  const minSafeLineHeight = Math.ceil(fontSize * 1.5);
  const needsLineHeight =
    typeof flat.lineHeight !== "number" || flat.lineHeight < minSafeLineHeight;
  const needsFontPadding = flat.includeFontPadding !== true;

  if (!needsLineHeight && !needsFontPadding) {
    return rawStyle;
  }

  const patchStyle: TextStyle = {
    includeFontPadding: true,
    ...(needsLineHeight ? { lineHeight: minSafeLineHeight } : {}),
  };

  return [rawStyle, patchStyle];
}

function buildPatchedProps(props: TextProps & { ref?: React.Ref<unknown> }) {
  return {
    textBreakStrategy: "simple" as const,
    android_hyphenationFrequency: "none" as const,
    maxFontSizeMultiplier: 1.15,
    ...props,
    style: normalizeAndroidTextStyle(props?.style),
  };
}

export function installAndroidTextPatch(): void {
  if (patched || Platform.OS !== "android") return;
  patched = true;

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const RN = require("react-native") as Record<string, unknown>;
  const OriginalText = RN.Text as TextComponentWithRef | undefined;
  if (!OriginalText) return;

  // React Native <=0.76 (forwardRef object with .render)
  if (typeof OriginalText.render === "function") {
    const originalRender = OriginalText.render;
    OriginalText.render = function patchedAndroidTextRender(
      props: TextProps,
      ...rest: unknown[]
    ) {
      return originalRender.call(this, buildPatchedProps(props), ...rest);
    };
    return;
  }

  // React Native 0.77+ / 0.88 (React 19 function component)
  if (typeof OriginalText === "function") {
    const PatchedAndroidText = (
      props: TextProps & { ref?: React.Ref<unknown> },
    ) => React.createElement(OriginalText, buildPatchedProps(props));
    PatchedAndroidText.displayName = "PatchedAndroidText";

    const descriptor = Object.getOwnPropertyDescriptor(RN, "Text");
    if (!descriptor || descriptor.configurable) {
      Object.defineProperty(RN, "Text", {
        configurable: true,
        enumerable: true,
        get: () => PatchedAndroidText,
      });
    }
  }
}

installAndroidTextPatch();
