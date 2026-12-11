import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  wrapper: {
    // width: 400,
    maxWidth: "100%",
    zIndex: 10,
  },

  container: {
    width: "100%",
    height: 56,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.sm,
    paddingHorizontal: THEME.spacing.lg,
    flexDirection: "row-reverse",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
    ...THEME.shadows.medium,
  },

  focused: {
    borderColor: THEME.colors.primary,
  },

  icon: {
    marginLeft: THEME.spacing.md,
  },

  text: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },

  placeholder: {
    color: THEME.colors.textSecondary,
  },

  options: {
    marginTop: 6,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.sm,
    ...THEME.shadows.small,
  },

  option: {
    padding: THEME.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.stroke,
  },

  optionText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
});
