import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const MENU_WIDTH = 150;

export const styles = StyleSheet.create({
  button: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  menu: {
    position: "absolute",
    width: MENU_WIDTH,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    elevation: 6,
    ...THEME.shadows.small,
  },
  item: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "flex-end",
  },
  text: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    textAlign: "right",
  },
  normal: { color: THEME.colors.text },
  danger: { color: "#D32F2F" },
  divider: {
    height: 1,
    backgroundColor: THEME.colors.stroke,
  },
});
