import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const TINT = "#E6F3EE";
const BORDER = "#CFE6DC";

export const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: TINT,
    borderWidth: 1,
    borderColor: BORDER,
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BORDER,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
  },
  numbers: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  completed: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.primary,
  },
  percentText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  track: {
    flexDirection: "row-reverse",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: THEME.colors.primary,
  },
  bottomRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  remainingGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.colors.primary,
  },
  remaining: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  duration: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});
