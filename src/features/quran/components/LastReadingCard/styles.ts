import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const HERO_BG = "#0B5A4A";
const SOFT_TEXT = "#9ED7C7";
const BAR_COLOR = "#F2D675";

export const styles = StyleSheet.create({
  card: {
    backgroundColor: HERO_BG,
    borderRadius: 16,
    padding: 16,
    ...THEME.shadows.medium,
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  badgeText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: "#D5EDE6",
  },
  time: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: SOFT_TEXT,
  },
  titleRow: {
    marginTop: 14,
    gap: 8,
  },
  title: {
    flexShrink: 1,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 24,
    color: "#FFFFFF",
    textAlign: "right",
  },
  percent: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: SOFT_TEXT,
  },
  details: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: SOFT_TEXT,
    textAlign: "right",
    marginTop: 4,
  },
  track: {
    flexDirection: "row-reverse",
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.25)",
    marginTop: 28,
    marginBottom: 16,
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: BAR_COLOR,
  },
  continueButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  continueText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: HERO_BG,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
  },
});
