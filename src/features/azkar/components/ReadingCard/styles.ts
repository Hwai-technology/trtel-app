import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const BROWN = "#8A5A24";

export const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "transparent",
    ...THEME.shadows.small,
  },
  cardCurrent: {
    borderColor: THEME.colors.primary,
  },

  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0EDE4",
  },
  badgeDone: {
    backgroundColor: THEME.colors.primary,
  },
  badgeCurrent: {
    backgroundColor: "#DDEFE8",
  },
  badgeText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  badgeTextCurrent: {
    color: THEME.colors.primary,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.text,
  },
  statusChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#E3F1EC",
  },
  statusText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 10,
    color: THEME.colors.primary,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: THEME.colors.primary,
  },
  repeatChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#EEEBE0",
  },
  repeatChipCurrent: {
    backgroundColor: "#F5E6C4",
  },
  repeatText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  repeatTextCurrent: {
    color: BROWN,
  },

  subtitle: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },

  text: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 17,
    lineHeight: 32,
    color: THEME.colors.text,
    textAlign: "right",
  },

  footer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EFECE3",
  },
  source: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
  },
});
