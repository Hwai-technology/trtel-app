import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const layoutStyles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 14,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  errorBanner: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: THEME.radius.md,
    padding: 12,
  },
  errorText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    color: "#B91C1C",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    padding: 16,
    gap: 12,
    ...THEME.shadows.small,
  },
  heroCard: {
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.radius.lg,
    padding: 16,
    gap: 10,
  },
  rowBetween: {
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  rowCenter: {
    alignItems: "center",
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignItems: "center",
    gap: 6,
  },
  badgeLive: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  badgePaused: {
    backgroundColor: "rgba(254, 243, 199, 0.95)",
  },
  badgeCompleted: {
    backgroundColor: "rgba(229, 231, 235, 0.95)",
  },
  badgeTextLight: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: "#FFFFFF",
  },
  badgeTextDark: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.text,
  },
  heroTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 19,
    color: "#FFFFFF",
  },
  heroSubtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: "rgba(255,255,255,0.86)",
  },
  meetBox: {
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: THEME.radius.md,
    padding: 12,
    gap: 8,
  },
  meetUrlText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: "#FFFFFF",
  },
  meetActions: {
    gap: 8,
    flexWrap: "wrap",
  },
  meetBtnPrimary: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: THEME.radius.sm,
    alignItems: "center",
    gap: 6,
  },
  meetBtnPrimaryText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  meetBtnGhost: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: THEME.radius.sm,
    alignItems: "center",
    gap: 6,
  },
  meetBtnGhostText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: "#FFFFFF",
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
  },
  mutedText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
});
