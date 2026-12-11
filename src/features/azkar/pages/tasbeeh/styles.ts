import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const GOLD = "#C9A24D";

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },

  chosenLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: GOLD,
    textAlign: "center",
  },
  chosenText: {
    marginTop: 12,
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 28,
    lineHeight: 52,
    color: THEME.colors.text,
    textAlign: "center",
  },

  counterCard: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  stepChip: {
    position: "absolute",
    top: 12,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#ECE9DF",
  },
  stepText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  dial: {
    height: 230,
    alignItems: "center",
    justifyContent: "center",
  },
  outerCircle: {
    position: "absolute",
    width: 192,
    height: 192,
    borderRadius: 96,
    backgroundColor: "#F3F2EB",
  },
  innerCircle: {
    position: "absolute",
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: "#EAF4EF",
  },
  dialContent: {
    alignItems: "center",
    gap: 10,
  },
  numbers: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    gap: 6,
  },
  count: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 64,
    lineHeight: 72,
    color: THEME.colors.primary,
  },
  total: {
    marginBottom: 12,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 22,
    color: THEME.colors.textSecondary,
  },
  hint: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  hintText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },

  remainingRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  remainingTitle: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  remainingLabel: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.primary,
  },
  remainingValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  track: {
    flexDirection: "row-reverse",
    height: 8,
    marginTop: 12,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "#E6E4DA",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: THEME.colors.primary,
  },

  buttonsRow: {
    flexDirection: "row-reverse",
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  buttonText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
  buttonTextGreen: {
    color: THEME.colors.primary,
  },
});