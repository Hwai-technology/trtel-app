import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    zIndex: 950,
  },
  banner: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "center",
    gap: 10,
    ...THEME.shadows.medium,
  },
  offlineBanner: {
    backgroundColor: "#FFF7EC",
    borderColor: "#E8C391",
  },
  maintenanceBanner: {
    backgroundColor: "#EEF8F4",
    borderColor: "#A9D5C6",
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  offlineIconBox: {
    backgroundColor: "#FDE8CC",
  },
  maintenanceIconBox: {
    backgroundColor: "#D6EFE6",
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  title: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
  },
  body: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11.5,
    lineHeight: 18,
    color: THEME.colors.textSecondary,
  },
  offlineText: {
    color: "#8C3D0C",
  },
  maintenanceText: {
    color: "#035246",
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    flexShrink: 0,
  },
  offlineRetry: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E4BA82",
  },
  maintenanceRetry: {
    backgroundColor: "#FFFFFF",
    borderColor: "#9FD0BF",
  },
  retryText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11.5,
    lineHeight: 18,
    paddingHorizontal: 2,
  },
});
