import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 42,
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: THEME.colors.cardInner,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    borderRadius: THEME.radius.sm,
    padding: 3,
  },

  option: {
    flex: 1,
    minHeight: 36,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },

  activeOption: {
    backgroundColor: THEME.colors.primary,
  },

  label: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    lineHeight: 20,
    paddingHorizontal: 4,
    textAlign: "center",
    color: THEME.colors.textSecondary,
  },

  activeLabel: {
    color: "#FFFFFF",
    fontFamily: THEME.typography.fontFamily.bold,
  },
});
