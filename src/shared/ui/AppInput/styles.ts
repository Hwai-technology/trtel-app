import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 54,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.sm,
    paddingHorizontal: THEME.spacing.lg,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: THEME.spacing.md,
    borderWidth: 1,
    borderColor: "transparent",
    ...THEME.shadows.small,
  },

  focused: {
    borderColor: THEME.colors.primary,
  },

  icon: {
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },

 input: {
  flex: 1,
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
});
