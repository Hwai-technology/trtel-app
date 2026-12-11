import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const BROWN = "#8A5A24";
const OLIVE = "#6B5A2E";
const QUOTE_BG = "#F6F1E6";
const FOOTER_BG = "#F8F5EC";
const BUTTON_CREAM = "#F6F3EA";

export const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  body: {
    padding: 16,
    gap: 14,
  },

  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.colors.primary,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
  },
  menuButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BUTTON_CREAM,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
  },

  quote: {
    gap: 10,
    padding: 16,
    borderRadius: 10,
    backgroundColor: QUOTE_BG,
    borderRightWidth: 4,
    borderRightColor: OLIVE,
  },
  quoteText: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 20,
    lineHeight: 36,
    color: THEME.colors.text,
    textAlign: "right",
  },
  chip: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "#ECE9DF",
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },

  noteText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    lineHeight: 26,
    color: THEME.colors.text,
    textAlign: "right",
  },
  moreButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 4,
  },
  moreText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: BROWN,
  },

  footer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: FOOTER_BG,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  footerGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  footerText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  openText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },

  menu: {
    position: "absolute",
    top: 56,
    left: 16,
    minWidth: 130,
    maxWidth: "60%",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    zIndex: 10,
    elevation: 6,
    ...THEME.shadows.small,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "flex-end",
  },
  menuText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    textAlign: "right",
  },
  editText: { color: "#C2571A" },
  deleteText: { color: "#D32F2F" },
  menuDivider: {
    height: 1,
    backgroundColor: THEME.colors.stroke,
  },
});
