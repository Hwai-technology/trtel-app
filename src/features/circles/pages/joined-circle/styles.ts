import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const ICON_COLOR = "#2F6F5C";
const GOLD = "#C9A24D";

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },

  chipsRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#F5E6C4",
    borderWidth: 1,
    borderColor: "#EBD6A0",
  },
  categoryText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: "#8A5A24",
  },
  joinedChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#CBEBDD",
  },
  joinedText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.primary,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    lineHeight: 30,
    color: THEME.colors.text,
    textAlign: "right",
  },

  grid: {
    gap: 10,
  },
  gridRow: {
    flexDirection: "row-reverse",
    gap: 10,
  },

  teacherBox: {
    gap: 8,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#F5F3EA",
  },
  teacherNameRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  teacherName: {
    flexShrink: 1,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.text,
    textAlign: "right",
  },
  teacherBio: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  experienceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  experienceText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },

  description: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    lineHeight: 28,
    color: THEME.colors.text,
    textAlign: "right",
  },
  divider: {
    height: 1,
    backgroundColor: "#EFECE3",
  },
  tags: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#EEEBE0",
  },
  tagText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },

  verse: {
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  verseRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  verseText: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 22,
    color: THEME.colors.text,
  },
  verseSource: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});