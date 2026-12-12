import { StyleSheet } from "react-native";
import { THEME } from "@/constants/theme";

export const styles = StyleSheet.create({
  card: {
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8E4D9",
    borderStartWidth: 4,
    ...THEME.shadows.small,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.992 }],
  },
  topRow: {
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  chips: {
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    flex: 1,
  },
  chip: {
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    lineHeight: 18,
  },
  newChip: {
    backgroundColor: "#F3EFE5",
    borderWidth: 1,
    borderColor: "#E5DFD0",
  },
  newChipText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    lineHeight: 17,
    color: THEME.colors.textSecondary,
  },
  text: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 21,
    lineHeight: 40,
    color: THEME.colors.text,
    paddingVertical: 2,
  },
  cardFooter: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F2EFE7",
  },
  tapHint: {
    alignItems: "center",
    gap: 6,
  },
  tapHintText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    lineHeight: 19,
    color: THEME.colors.primary,
  },
});
