import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },

  row: {
    flexDirection: "row-reverse", // أول خانة على اليمين
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  box: {
    flex: 1,
    maxWidth: 48,
    height: 56,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
    ...THEME.shadows.small,
  },

  boxActive: {
    borderColor: THEME.colors.primary,
  },

  digit: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 22,
    color: THEME.colors.text,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.colors.gold,
  },

  hiddenInput: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0,
  },
});
