import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";
import { REQUEST_TONES } from "../requestTones";

export const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  title: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    lineHeight: 26,
    color: THEME.colors.primary,
    textAlign: "right",
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
  },
  divider: {
    height: 1,
    backgroundColor: "#EFECE3",
  },
  infoList: {
    gap: 8,
  },
  infoLine: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  infoStrong: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.text,
  },

  message: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  messagePending: {
    backgroundColor: "#F3F1E8",
    borderColor: "#ECE9DF",
  },
  messageAccepted: {
    backgroundColor: "#E8F3EE",
    borderColor: "#CFE6DC",
  },
  messageRejected: {
    backgroundColor: "#FCEEEE",
    borderColor: "#F3D2D2",
  },
  messageText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 20,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  rejectedTexts: {
    flex: 1,
    gap: 2,
  },
  rejectedTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: REQUEST_TONES.rejected.color,
    textAlign: "right",
  },
  rejectedReason: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 20,
    color: "#C0504A",
    textAlign: "right",
  },

  buttonsRow: {
    flexDirection: "row-reverse",
    gap: 10,
  },
  mainButton: {
    flex: 1,
  },
  secondaryButton: {
    width: 84,
  },
});
