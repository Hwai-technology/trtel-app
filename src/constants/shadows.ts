import { Platform } from "react-native";

export const SHADOWS = {
  small:
    Platform.select({
      ios: {
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
      default: {
        boxShadow: "0px 1px 3px rgba(0, 0, 0, 0.06)",
      },
    }) ?? {},

  medium:
    Platform.select({
      ios: {
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      default: {
        boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.10)",
      },
    }) ?? {},
};
