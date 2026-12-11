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
    minHeight: 48,
    overflow: "hidden",
  },
  wrapperFocused: {
    borderColor: THEME.colors.primary,
  },
  countryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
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
    maxHeight: 500,
  },
  sheetHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
  },
  list: {
    maxHeight: 360,
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1EFE7",
  },
  rowActive: {
    backgroundColor: "#EEF8F4",
    borderRadius: THEME.radius.sm,
  },
  rowRight: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  countryName: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 14,
    color: THEME.colors.text,
  },
  rowDial: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.primary,
  },
});
