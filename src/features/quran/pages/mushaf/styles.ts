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
    paddingTop: 6,
  },
  body: {
    flexGrow: 1,
    paddingVertical: 14,
    paddingHorizontal: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  pagePressArea: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  madinahOuterFrame: {
    flex: 1,
    marginVertical: 4,
    padding: 3,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#C9A24D",
    backgroundColor: "#FCF8EE",
  },
  madinahInnerFrame: {
    flex: 1,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "#0B5A4A",
    backgroundColor: "#FCF8EE",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  madinahPageContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "space-between",
  },
  madinahOpeningPage: {
    justifyContent: "center",
    gap: 10,
  },
  madinahOpeningGroup: {
    width: "100%",
    alignItems: "center",
    gap: 6,
  },
  madinahLineSlot: {
    width: "100%",
    justifyContent: "center",
    paddingVertical: 1,
  },
  madinahHeaderSlot: {
    paddingTop: 4,
    paddingBottom: 2,
    gap: 2,
  },
  madinahLineRow: {
    width: "100%",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  madinahLineCentered: {
    justifyContent: "center",
    gap: 6,
  },
  madinahWord: {
    fontFamily: THEME.typography.fontFamily.quran,
    color: "#1B1F1E",
    writingDirection: "rtl",
    includeFontPadding: false,
  },
  ayahMedallion: {
    paddingHorizontal: 4,
    borderWidth: 1.2,
    borderColor: "#C9A24D",
    backgroundColor: "#F6EBD0",
    alignItems: "center",
    justifyContent: "center",
  },
  ayahMedallionBookmarked: {
    borderColor: THEME.colors.primary,
    backgroundColor: "#DCEFE8",
  },
  ayahMedallionReciting: {
    borderColor: "#C9A24D",
    backgroundColor: THEME.colors.primary,
  },
  ayahMedallionText: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: "#8A5A24",
    textAlign: "center",
    includeFontPadding: false,
  },
  ayahMedallionTextBookmarked: {
    color: THEME.colors.primary,
  },
  ayahMedallionTextReciting: {
    color: "#FFFFFF",
  },
  recitingAyah: {
    backgroundColor: "#D6EFE5",
    color: "#035246",
    borderRadius: 5,
  },
  recitingWord: {
    backgroundColor: "#047464",
    color: "#FFFFFF",
    borderRadius: 5,
  },
  madinahSurahCartouche: {
    width: "100%",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 4,
    borderRadius: 8,
    backgroundColor: "#EFE6CC",
    borderWidth: 1.2,
    borderColor: "#C9A24D",
  },
  madinahCartoucheDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#0B5A4A",
    borderWidth: 1,
    borderColor: "#C9A24D",
  },
  madinahSurahTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: "#0B5A4A",
    textAlign: "center",
  },
  madinahBasmala: {
    fontFamily: THEME.typography.fontFamily.quran,
    color: "#0B5A4A",
    textAlign: "center",
    writingDirection: "rtl",
    marginBottom: 2,
  },
  topOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 25,
    backgroundColor: "rgba(247, 246, 239, 0.97)",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.stroke,
    ...THEME.shadows.small,
  },
  bottomOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 25,
    backgroundColor: "rgba(247, 246, 239, 0.97)",
    paddingTop: 8,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.stroke,
    ...THEME.shadows.small,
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
    width: "100%",
    fontFamily: THEME.typography.fontFamily.quran,
    color: THEME.colors.text,
    textAlign: "justify",
    writingDirection: "rtl",
    alignSelf: "center",
  },
  marker: {
    fontFamily: THEME.typography.fontFamily.bold,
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
