import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 4,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#F3F0E6",
  },
  arrow: {
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
  subtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});
