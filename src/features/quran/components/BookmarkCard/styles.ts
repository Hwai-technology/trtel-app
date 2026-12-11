import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const BROWN = "#8A5A24";
const QUOTE_BG = "#F6F4EC";

export const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    padding: 16,
    gap: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EFE6D2",
  },
  titles: {
    alignItems: "flex-end",
    gap: 2,
  },
  titleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
  },
  lastChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#E4F2EE",
  },
  lastChipText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 10,
    color: THEME.colors.primary,
  },
  subtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },

  quote: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: QUOTE_BG,
  },
  verse: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 22,
    lineHeight: 44,
    color: THEME.colors.text,
    textAlign: "center",
  },

  chips: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#ECE9DF",
    overflow: "hidden",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: THEME.colors.textSecondary,
  },

  footer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resumeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 34,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: THEME.colors.primary,
  },
  resumeText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: "#FFFFFF",
  },
  goLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  goText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  hizb: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: BROWN,
  },
});
