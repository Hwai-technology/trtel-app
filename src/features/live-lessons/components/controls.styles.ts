import { StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";

export const controlStyles = StyleSheet.create({
  statsRow: {
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#F8FAF9",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 20,
    color: THEME.colors.primary,
  },
  statLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  spotlightBox: {
    backgroundColor: "#F0FDF9",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: THEME.radius.md,
    padding: 14,
    gap: 6,
  },
  spotlightName: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    color: THEME.colors.primary,
  },
  spotlightMeta: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
  controlsGrid: {
    gap: 10,
  },
  controlsRow: {
    gap: 10,
  },
  controlBtn: {
    flex: 1,
    borderRadius: THEME.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  controlPrimary: {
    backgroundColor: THEME.colors.primary,
  },
  controlSecondary: {
    backgroundColor: "#EEF5F3",
    borderWidth: 1,
    borderColor: "#C5DFD8",
  },
  controlWarn: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FCD34D",
  },
  controlDanger: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  controlDisabled: {
    opacity: 0.45,
  },
  controlTextLight: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: "#FFFFFF",
  },
  controlTextPrimary: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.primary,
  },
  controlTextWarn: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: "#92400E",
  },
  controlTextDanger: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: "#B91C1C",
  },
  yourTurnCard: {
    backgroundColor: "#FFFBEB",
    borderWidth: 2,
    borderColor: "#D97706",
    borderRadius: THEME.radius.lg,
    padding: 18,
    gap: 10,
  },
  yourTurnTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 19,
    color: "#92400E",
  },
  yourTurnBody: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 14,
    color: "#78350F",
    lineHeight: 22,
  },
  readingCard: {
    backgroundColor: "#ECFDF5",
    borderWidth: 2,
    borderColor: THEME.colors.primary,
    borderRadius: THEME.radius.lg,
    padding: 18,
    gap: 10,
  },
  readingTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.primary,
  },
  readingHint: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.text,
    lineHeight: 21,
  },
  queueItem: {
    backgroundColor: "#F9FAFB",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    padding: 12,
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  queueItemActive: {
    backgroundColor: "#ECFDF5",
    borderColor: THEME.colors.primary,
  },
  queuePosBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E6F4F1",
    alignItems: "center",
    justifyContent: "center",
  },
  queuePosText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  queueName: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "#E5E7EB",
  },
  statusPillText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: THEME.colors.text,
  },
  smallAssignBtn: {
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: THEME.radius.sm,
  },
  smallAssignText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: "#FFFFFF",
  },
});
