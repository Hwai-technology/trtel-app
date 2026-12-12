import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  button: {
    borderRadius: THEME.radius.md,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: THEME.spacing.xl,
    paddingVertical: 11,
    gap: 10,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  large: {
    width: "100%",
    minHeight: 52,
  },
  medium: {
    width: "100%",
    minHeight: 44,
  },
  small: {
    minWidth: 124,
    maxWidth: "100%",
    paddingHorizontal: THEME.spacing.lg,
    minHeight: 40,
  },
  primary: {
    backgroundColor: THEME.colors.primary,
    ...THEME.shadows.small,
  },
  danger: {
    backgroundColor: "#D32F2F",
    ...THEME.shadows.small,
  },
  secondaryWhite: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
  },
  secondaryCream: {
    backgroundColor: "#F2EFE7",
    borderWidth: 1,
    borderColor: "#E5E0D2",
  },
  iconWrap: {
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: THEME.typography.fontSize.md,
    lineHeight: 26,
    textAlign: "center",
    paddingHorizontal: 10,
    flexShrink: 1,
  },
  disabled: {
    opacity: 0.72,
  },
});
