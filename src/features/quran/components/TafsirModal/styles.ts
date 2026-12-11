import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const BROWN = "#8A5A24";
const GOLD_TINT = "#F5DCA8";
const CREAM = "#FBF7EA";
const BUTTON_CREAM = "#F6F3EA";

export const styles = StyleSheet.create({
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: GOLD_TINT,
  },
  titles: {
    flex: 1,
    alignItems: "flex-end",
    gap: 2,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    color: THEME.colors.text,
    textAlign: "right",
  },
  subtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: BROWN,
    textAlign: "right",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BUTTON_CREAM,
  },

  scroll: {
    marginTop: 16,
    maxHeight: 380,
  },
  box: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: CREAM,
    gap: 8,
  },
  ayah: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 16,
    lineHeight: 30,
    color: THEME.colors.primary,
    textAlign: "right",
  },
  tafsir: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    lineHeight: 26,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  empty: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});
