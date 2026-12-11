import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  footer: {
    alignItems: "center",
    gap: 6,
    marginTop: 28,
  },
  bordered: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#ECE9DF",
  },
  quote: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  brand: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});
