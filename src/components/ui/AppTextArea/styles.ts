import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  container: {
    minHeight: 120,
    backgroundColor: "#FBF7EA",
    borderRadius: THEME.radius.sm,
    padding: THEME.spacing.lg,
    borderWidth: 1,
    borderColor: "transparent",
  },

  focused: {
    borderColor: THEME.colors.primary,
  },

  input: {
    flex: 1,
    minHeight: 72,
    maxHeight: 160,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
    padding: 0,

    borderWidth: 0,
    borderColor: "transparent",
    outlineWidth: 0,
    outlineStyle: "none" as any,
  },
white: {
  backgroundColor: "#FFFFFF",
  borderColor: "#E3DFD2",
},
  counter: {
    alignSelf: "flex-start",
    marginTop: 8,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});
