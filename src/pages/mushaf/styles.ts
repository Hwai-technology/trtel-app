import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";
import { AYAH_HIGHLIGHT, GOLD } from "./helpers";

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  flex: {
    flex: 1,
  },
  tabs: {
    paddingTop: 12,
  },
  page: {
    flex: 1,
    paddingTop: 12,
  },
  body: {
    flexGrow: 1,
    paddingVertical: 16,
  },

  surahBanner: {
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 14,
    borderRadius: THEME.radius.md,
    backgroundColor: "#EFECE0",
    borderWidth: 1,
    borderColor: THEME.colors.gold,
    gap: 2,
  },
  surahBannerTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    color: THEME.colors.primary,
    textAlign: "center",
  },
  surahBannerMeta: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },

  basmalaBox: {
    alignItems: "center",
    marginBottom: 18,
    paddingVertical: 6,
  },
  basmalaText: {
    fontFamily: THEME.typography.fontFamily.quran,
    color: THEME.colors.primary,
    textAlign: "center",
    writingDirection: "rtl",
  },
  basmalaDivider: {
    width: 96,
    height: 2,
    borderRadius: 1,
    backgroundColor: THEME.colors.gold,
    opacity: 0.7,
    marginTop: 8,
  },

  mushaf: {
    fontFamily: THEME.typography.fontFamily.quran,
    color: THEME.colors.text,
    textAlign: "right",
    writingDirection: "rtl",
  },
  marker: {
    fontFamily: THEME.typography.fontFamily.quran,
    color: GOLD,
  },
  markerBookmarked: {
    color: THEME.colors.primary,
  },
  selectedAyah: {
    backgroundColor: AYAH_HIGHLIGHT,
  },

  pagerRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  pagerBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: THEME.radius.sm,
    backgroundColor: "#E5F1ED",
  },
  pagerBtnDisabled: {
    opacity: 0.4,
  },
  pagerText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  pagerCenter: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },

  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  empty: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
});
