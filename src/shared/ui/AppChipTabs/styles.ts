import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexShrink: 0,
    minHeight: 38,
    paddingVertical: 7,
    paddingHorizontal: 18,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
  },
  chipActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  text: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12.5,
    lineHeight: 22,
    paddingHorizontal: 6,
    textAlign: "center",
    color: THEME.colors.textSecondary,
  },
  textActive: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: "#FFFFFF",
  },
});
