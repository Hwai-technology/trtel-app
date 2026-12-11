import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 10,
  },
  info: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#F0EADA",
  },
  infoText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    lineHeight: 22,
    color: THEME.colors.text,
    textAlign: "right",
  },
  link: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  linkText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
});
