import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const BROWN = "#8A5A24";
const CREAM = "#F7F5EC";
const ICON_COLOR = "#2F6F5C";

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

  statusRow: {
    alignItems: "flex-end",
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    lineHeight: 30,
    color: THEME.colors.primary,
    textAlign: "right",
  },

  referenceBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    backgroundColor: CREAM,
  },
  referenceInfo: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  referenceLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  referenceValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.text,
  },
  copyButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  copyText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.text,
  },

  description: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 26,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },

  rows: {
    gap: 10,
  },

  teacherRow: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: CREAM,
  },
  teacherTexts: {
    flex: 1,
    gap: 6,
  },
  teacherNameRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  teacherName: {
    flexShrink: 1,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
  teacherBio: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 22,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  photo: {
    width: 64,
    height: 64,
    borderRadius: 10,
  },
  photoPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ECE9DF",
  },

  certificate: {
    gap: 4,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#EDE3C8",
  },
  certificateTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: "#3F2F14",
    textAlign: "right",
  },
  certificateText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: BROWN,
    textAlign: "right",
  },

  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: "#FCFAF3",
    borderTopWidth: 1,
    borderTopColor: "#EFECE3",
    ...THEME.shadows.medium,
  },
  bottomNote: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
});
