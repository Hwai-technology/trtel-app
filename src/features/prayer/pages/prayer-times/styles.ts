import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";
import { GOLD, HERO_BG, SOFT_TEXT } from "./helpers";

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingTop: THEME.spacing.lg,
    gap: THEME.spacing.xl,
  },

  heroCard: {
    backgroundColor: HERO_BG,
    borderRadius: THEME.radius.lg,
    padding: THEME.spacing.xl,
    gap: 14,
    ...THEME.shadows.medium,
  },
  heroTopRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  locationChip: {
    flexShrink: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: THEME.radius.full,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  locationText: {
    flexShrink: 1,
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: "#FFFFFF",
  },
  refreshBtn: {
    width: 34,
    height: 34,
    borderRadius: THEME.radius.full,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  countdownBlock: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
  },
  nextLabel: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 14,
    color: SOFT_TEXT,
  },
  countdown: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 40,
    lineHeight: 50,
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  nextTimeText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.gold,
  },
  dateRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  dateText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: SOFT_TEXT,
  },
  dateDot: {
    color: GOLD,
    fontSize: 12,
  },
  adhanHeroBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 44,
    borderRadius: THEME.radius.sm,
    backgroundColor: "#FFFFFF",
  },
  adhanHeroBtnActive: {
    backgroundColor: "#C0392B",
  },
  adhanHeroBtnText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: HERO_BG,
  },
  adhanHeroBtnTextActive: {
    color: "#FFFFFF",
  },

  errorBanner: {
    backgroundColor: THEME.colors.errorBackground,
    borderWidth: 1,
    borderColor: THEME.colors.errorBorder,
    borderRadius: THEME.radius.sm,
    padding: THEME.spacing.md,
  },
  errorText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    color: THEME.colors.errorText,
    textAlign: "right",
  },

  section: {
    gap: THEME.spacing.md,
  },
  sectionHeader: {
    alignItems: "flex-end",
    gap: 2,
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  sectionHint: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },

  listCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    overflow: "hidden",
    ...THEME.shadows.small,
  },
  prayerRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: 14,
  },
  prayerRowBorder: {
    borderTopWidth: 1,
    borderTopColor: THEME.colors.stroke,
  },
  prayerRowActive: {
    backgroundColor: "#EEF7F4",
  },
  prayerRight: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },
  prayerIconBox: {
    width: 36,
    height: 36,
    borderRadius: THEME.radius.sm,
    backgroundColor: "#EBF4F1",
    alignItems: "center",
    justifyContent: "center",
  },
  prayerIconBoxActive: {
    backgroundColor: THEME.colors.primary,
  },
  prayerNameGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  prayerName: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
  },
  prayerNameActive: {
    color: THEME.colors.primary,
  },
  nextBadge: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 10,
    color: THEME.colors.primary,
    backgroundColor: "#D6EFE7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: THEME.radius.full,
  },
  prayerLeft: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },
  prayerTime: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
  },
  prayerTimeActive: {
    color: THEME.colors.primary,
  },
  bellBtn: {
    width: 34,
    height: 34,
    borderRadius: THEME.radius.sm,
    backgroundColor: THEME.colors.cardInner,
    alignItems: "center",
    justifyContent: "center",
  },
  bellBtnActive: {
    backgroundColor: "#E3F2ED",
  },
  bellPlaceholder: {
    width: 34,
    height: 34,
  },

  muezzinList: {
    gap: 10,
  },
  muezzinCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    padding: 14,
    ...THEME.shadows.small,
  },
  muezzinCardSelected: {
    borderColor: THEME.colors.primary,
    backgroundColor: "#F4FAF8",
  },
  muezzinInfo: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: THEME.colors.stroke,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleSelected: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  muezzinTexts: {
    alignItems: "flex-end",
    flex: 1,
  },
  muezzinName: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
  muezzinSub: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  playSmallBtn: {
    width: 38,
    height: 38,
    borderRadius: THEME.radius.full,
    backgroundColor: "#E5F1ED",
    alignItems: "center",
    justifyContent: "center",
  },
  playSmallBtnActive: {
    backgroundColor: "#C0392B",
  },
});
