import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  cardContent: {
    backgroundColor: THEME.colors.cardInner,
    borderRadius: THEME.radius.sm,
    padding: THEME.spacing.md,
  },
  card: {
    borderRadius: THEME.radius.sm,
    padding: THEME.spacing.lg,
  },

  default: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
  },

  morning: {
    backgroundColor: "rgba(248, 220, 167, 0.3)",
  },

  evening: {
    backgroundColor: "rgba(154, 243, 223, 0.3)",
  },

  info: {
    backgroundColor: "rgba(229, 241, 237, 1)",
    borderWidth: 1,
    borderColor: "rgba(22, 134, 117, 0.25)",
  },

  error: {
    backgroundColor: THEME.colors.errorBackground,
    borderWidth: 1,
    borderColor: THEME.colors.errorBorder,
  },

  warning: {
    backgroundColor: "rgba(251, 223, 170, 0.3)",
  },

  gold: {
    backgroundColor: "rgba(217, 191, 140, 0.3)",
  },
});
