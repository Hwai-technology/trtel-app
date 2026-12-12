import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.sm,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    minHeight: 52,
    overflow: "hidden",
  },
  wrapperFocused: {
    borderColor: THEME.colors.primary,
  },
  countryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#F6F4EC",
    borderRightWidth: 1,
    borderRightColor: THEME.colors.stroke,
  },
  flag: {
    fontSize: 18,
  },
  dialCode: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
    color: THEME.colors.text,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "left",
  },
  sheetContainer: {
    gap: 10,
    maxHeight: 520,
  },
  sheetHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    lineHeight: 24,
    color: THEME.colors.text,
  },
  countHint: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11.5,
    lineHeight: 18,
    color: THEME.colors.textSecondary,
  },
  list: {
    maxHeight: 350,
  },
  row: {
    height: 50,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1EFE7",
  },
  rowActive: {
    backgroundColor: "#EEF8F4",
    borderRadius: THEME.radius.sm,
  },
  rowRight: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  countryName: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: 2,
    color: THEME.colors.text,
  },
  rowDial: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
    flexShrink: 0,
    color: THEME.colors.primary,
  },
  footerLoader: {
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
