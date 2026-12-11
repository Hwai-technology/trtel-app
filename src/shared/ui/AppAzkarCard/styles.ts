import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    borderRadius: THEME.radius.md,
    padding: THEME.spacing.lg,
    gap: 16,
    ...THEME.shadows.small,
  },

  completedContainer: {
    backgroundColor: "#F0F7F4",
    borderColor: "#B8D9CE",
  },

  text: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
    lineHeight: 28,
  },

  footer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },

  counter: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.primary,
  },

  completedBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
  },

  completedText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.primary,
  },
});
