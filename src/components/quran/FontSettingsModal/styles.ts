import { Platform, StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const serif = Platform.select({ ios: "Georgia", default: "serif" });

const BROWN = "#8A5A24";
const CREAM = "#FBF7EA";
const BUTTON_CREAM = "#F6F3EA";

export const styles = StyleSheet.create({
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 14,
    color: THEME.colors.text,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BUTTON_CREAM,
  },

  box: {
    marginTop: 16,
    padding: 12,
    borderRadius: 10,
    backgroundColor: CREAM,
    gap: 8,
  },
  boxHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.text,
  },
  value: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: BROWN,
  },

  sliderRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  slider: {
    flex: 1,
    height: 32,
    transform: [{ scaleX: -1 }],
  },
  smallA: {
    fontFamily: serif,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
  bigA: {
    fontFamily: serif,
    fontSize: 20,
    fontWeight: "700",
    color: THEME.colors.text,
  },

  section: {
    marginTop: 16,
  },
});
