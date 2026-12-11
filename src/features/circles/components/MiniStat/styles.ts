import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  box: {
    flex: 1,
    gap: 6,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#F5F3EA",
  },
  labelRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  value: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    color: THEME.colors.text,
    textAlign: "right",
  },
});
