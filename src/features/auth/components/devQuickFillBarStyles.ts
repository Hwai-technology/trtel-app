import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const devQuickFillStyles = StyleSheet.create({
  container: {
    backgroundColor: "#F6FAF8",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#B7D9CD",
    borderRadius: THEME.radius.md,
    padding: 12,
    gap: 8,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  row: {
    gap: 6,
  },
  chip: {
    flex: 1,
    minWidth: 0,
    minHeight: 42,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CFE5DC",
    borderRadius: THEME.radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  chipPressed: {
    backgroundColor: "#E3F2ED",
    transform: [{ scale: 0.98 }],
  },
  chipDisabled: {
    opacity: 0.6,
  },
  iconWrap: {
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12.5,
    lineHeight: 20,
    flexShrink: 1,
    color: THEME.colors.primary,
    textAlign: "center",
  },
  serverChip: {
    flex: 1,
    minWidth: 0,
    minHeight: 36,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CFE5DC",
    borderRadius: THEME.radius.sm,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  serverChipActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  serverChipText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11.5,
    color: THEME.colors.primary,
  },
  serverChipTextActive: {
    color: "#FFFFFF",
  },
  endpointHint: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 10.5,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
});
