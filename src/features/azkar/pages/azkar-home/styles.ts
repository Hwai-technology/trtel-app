import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

const BROWN = "#8A5A24";

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 20,
  },

  dayRow: {
    flexDirection: "row-reverse",
    gap: 10,
  },
  worshipGrid: {
    gap: 10,
    paddingHorizontal: 24,
  },
  gridRow: {
    flexDirection: "row-reverse",
    gap: 12,
  },
  filler: {
    flex: 1,
  },
  footerLink: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 6,
  },
  footerLinkText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: BROWN,
  },

  section: {
    gap: 6,
  },
  overline: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  overlineText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  sectionHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 20,
    color: THEME.colors.text,
    textAlign: "right",
  },
  sectionSubtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  moodGrid: {
    gap: 12,
    marginTop: 10,
    paddingHorizontal: 24,
  },

  banner: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#F5E9C9",
  },
  bannerTexts: {
    flex: 1,
    alignItems: "flex-end",
    gap: 2,
  },
  bannerTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: BROWN,
  },
  bannerSubtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: "#8A6B3A",
    textAlign: "right",
  },

  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewAllText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  collections: {
    gap: 16,
  },
});