import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  strip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 10,
    borderColor: THEME.colors.stroke,
  },
  lineBelow: {
    borderBottomWidth: 1,
  },
  lineAbove: {
    borderTopWidth: 1,
  },
  text: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  right: {
    flex: 1,
    textAlign: "right",
  },
  centerGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
  },
  left: {
    flex: 1,
    textAlign: "left",
  },
  centerHighlight: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.primary,
  },
});
