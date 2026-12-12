import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";
import { HERO_BG, SOFT_TEXT } from "./helpers";

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingTop: THEME.spacing.lg,
    gap: THEME.spacing.xl,
  },

  adhanBanner: {
    backgroundColor: HERO_BG,
    borderRadius: THEME.radius.lg,
    padding: THEME.spacing.lg,
    ...THEME.shadows.medium,
  },
  adhanTop: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  adhanTexts: {
    flex: 1,
    minWidth: 0,
    alignItems: "stretch",
    gap: 4,
  },
  adhanTag: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: THEME.colors.gold,
    textAlign: "right",
  },
  adhanNext: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 20,
    color: "#FFFFFF",
    textAlign: "right",
  },
  adhanCountdown: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: SOFT_TEXT,
    textAlign: "right",
  },
  adhanPlayBtn: {
    width: 44,
    height: 44,
    borderRadius: THEME.radius.full,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  adhanPlayBtnActive: {
    backgroundColor: "#C0392B",
  },

  section: {
    gap: THEME.spacing.sm,
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
    textAlign: "right",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    overflow: "hidden",
    ...THEME.shadows.small,
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: 14,
    gap: 10,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: THEME.colors.stroke,
  },
  rowRight: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: THEME.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTexts: {
    flex: 1,
    minWidth: 0,
    alignItems: "stretch",
    gap: 2,
  },
  rowTitle: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
  rowSubtitle: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  rowLeft: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    minWidth: 24,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: THEME.radius.full,
    backgroundColor: "#E5F1ED",
    alignItems: "center",
  },
  badgeText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.primary,
  },
});
