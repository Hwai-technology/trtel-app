import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    paddingHorizontal: THEME.spacing.md,
    paddingTop: THEME.spacing.xs,
    backgroundColor: "transparent",
  },
  bar: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#E6E2D6",
    paddingVertical: 7,
    paddingHorizontal: 8,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    ...THEME.shadows.medium,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    borderRadius: 20,
    gap: 3,
  },
  tabActive: {
    backgroundColor: "rgba(4, 116, 100, 0.08)",
  },
  tabPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.96 }],
  },
  iconWrap: {
    width: 28,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 10.5,
    lineHeight: 16,
    paddingHorizontal: 2,
    textAlign: "center",
    color: THEME.colors.textSecondary,
  },
  labelActive: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.primary,
  },
  activeIndicator: {
    width: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: THEME.colors.gold,
    marginTop: 2,
  },
  inactiveIndicatorSpacer: {
    width: 20,
    height: 3,
    marginTop: 2,
  },
});
