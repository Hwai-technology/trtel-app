import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row-reverse",
    gap: 10,
  },

  action: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: "#FBF7EA",
  },

  label: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: 4,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },

  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
