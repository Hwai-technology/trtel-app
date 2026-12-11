import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  chipsRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  text: {
    marginTop: 28,
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 28,
    lineHeight: 60,
    color: THEME.colors.text,
    textAlign: "center",
  },

  divider: {
    alignSelf: "center",
    width: 48,
    height: 1,
    marginTop: 28,
    marginBottom: 20,
    backgroundColor: "#D8D5CB",
  },

  sourceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  sourceLabel: {
    flexShrink: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  sourceValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.text,
  },
  context: {
    marginTop: 6,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
});
