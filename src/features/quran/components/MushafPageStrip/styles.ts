import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  strip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 10,
    borderColor: THEME.colors.stroke,
  },
  lineBelow: {
    borderBottomWidth: 1,
  },
  lineAbove: {
    borderTopWidth: 1,
  },
  text: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  right: {
    flex: 1,
    textAlign: "right",
  },
  centerCluster: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  centerGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
  },
  listenPill: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#E5F3EE",
    borderWidth: 1,
    borderColor: "#BFE1D6",
  },
  listenPillActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  listenPillText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.primary,
  },
  listenPillTextActive: {
    color: "#FFFFFF",
  },
  left: {
    flex: 1,
    textAlign: "left",
  },
  centerHighlight: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.primary,
  },
});
