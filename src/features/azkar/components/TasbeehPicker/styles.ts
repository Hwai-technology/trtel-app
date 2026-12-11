import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  scroll: {
    marginTop: 12,
    maxHeight: 380,
  },
  group: {
    gap: 8,
    marginBottom: 16,
  },
  groupTitle: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FBF7EA",
    borderWidth: 1,
    borderColor: "transparent",
  },
  rowSelected: {
    borderColor: THEME.colors.primary,
  },
  text: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 17,
    lineHeight: 30,
    color: THEME.colors.text,
    textAlign: "right",
  },
  meta: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  targetChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#EEEBE0",
  },
  targetText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});
