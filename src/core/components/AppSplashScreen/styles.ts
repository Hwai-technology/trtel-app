import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: THEME.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    zIndex: 9999,
    elevation: 9999,
  },

  topLeftOval: {
    position: "absolute",
    top: -12,
    left: -46,
    width: 155,
    height: 175,
    borderRadius: 84,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    transform: [{ rotate: "-22deg" }],
  },
  topLeftChevron: {
    position: "absolute",
    top: 34,
    left: 62,
    transform: [{ rotate: "22deg" }],
  },

  topRightOval: {
    position: "absolute",
    top: 68,
    right: -52,
    width: 180,
    height: 215,
    borderRadius: 96,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    transform: [{ rotate: "24deg" }],
  },
  topRightChevron: {
    position: "absolute",
    top: 26,
    right: 68,
    transform: [{ rotate: "-24deg" }],
  },

  center: {
    alignItems: "center",
    gap: 24,
    paddingHorizontal: THEME.spacing.xl,
  },

  leafBadge: {
    backgroundColor: THEME.colors.background,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 16,
    ...THEME.shadows.medium,
  },

  logo: {
    width: "86%",
    height: "86%",
  },

  tagline: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 16,
    lineHeight: 26,
    color: "#FFFFFF",
    textAlign: "center",
  },
});
