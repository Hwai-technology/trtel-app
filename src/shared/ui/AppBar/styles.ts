import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 56,
    backgroundColor: THEME.colors.background,
    paddingHorizontal: THEME.spacing.lg,
    flexDirection: "row-reverse",
    alignItems: "center",
    ...THEME.shadows.small,
  },
  badge: {
    flexShrink: 0,
    marginRight: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#ECE9DF",
  },
  badgeText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11.5,
    lineHeight: 19,
    paddingHorizontal: 4,
    color: THEME.colors.textSecondary,
  },
  backButton: {
    width: 40,
    height: 40,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    ...THEME.shadows.small,
  },
  backButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  title: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    lineHeight: 24,
    paddingHorizontal: 2,
    color: THEME.colors.text,
    textAlign: "right",
  },
  subtitle: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11.5,
    lineHeight: 18,
    paddingHorizontal: 2,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: THEME.spacing.md,
    alignItems: "stretch",
  },
  spacer: {
    width: 8,
  },
  logo: {
    width: 44,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: THEME.colors.primary,
    borderTopLeftRadius: 22,
    borderBottomRightRadius: 22,
    overflow: "hidden",
    padding: 3,
  },
});
