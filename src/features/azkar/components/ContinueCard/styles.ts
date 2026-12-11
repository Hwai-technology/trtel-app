import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const BROWN = "#8A5A24";

export const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.colors.primary,
  },
  heading: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    color: THEME.colors.text,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#F5E6C4",
  },
  statusText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: BROWN,
  },
  category: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.primary,
    textAlign: "right",
  },
  positionRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  positionLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  positionValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.text,
  },
  metaRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  percentText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  remainingText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: BROWN,
  },
  track: {
    flexDirection: "row-reverse",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "#ECE9DF",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: THEME.colors.primary,
  },
});
