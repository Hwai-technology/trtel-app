import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  message: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "right",
    marginTop: 8,
  },
  buttons: {
    flexDirection: "row-reverse",
    gap: 12,
    marginTop: 20,
  },
  buttonWrap: {
    flex: 1,
  },
});
