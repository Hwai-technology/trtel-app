import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    overflow: "hidden",
  },
  watermark: {
    position: "absolute",
    top: 36,
    left: 12,
    opacity: 0.3,
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  chip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
  },
  sideLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  title: {
    marginTop: 14,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.text,
    textAlign: "right",
  },
  description: {
    marginTop: 8,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 24,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  content: {
    marginTop: 16,
  },
  footer: {
    marginTop: 16,
  },
});
