import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  box: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
  },
  value: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 26,
  },
});
