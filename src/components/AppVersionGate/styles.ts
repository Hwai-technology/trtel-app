import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  forceOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: THEME.colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: THEME.spacing.xxl,
    zIndex: 999,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.lg,
    padding: THEME.spacing.xxl,
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    ...THEME.shadows.medium,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#E3F2ED",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 19,
    color: THEME.colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
});
