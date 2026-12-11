import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  button: {
    borderRadius: THEME.radius.md,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: THEME.spacing.lg,
    gap: 8,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  large: {
    width: "100%",
    minHeight: 50,
  },
  medium: {
    width: "100%",
    minHeight: 42,
  },
  small: {
    minWidth: 120,
    maxWidth: "100%",
    paddingHorizontal: THEME.spacing.lg,
    minHeight: 38,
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
  text: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: THEME.typography.fontSize.md,
    textAlign: "center",
  },
  disabled: {
    opacity: 0.72,
  },
});
