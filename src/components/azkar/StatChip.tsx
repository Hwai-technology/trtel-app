import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

export type StatChipTone = "green" | "gray";

const TONES = {
  green: { bg: "#E3F1EC", border: "#CFE6DC", color: THEME.colors.primary },
  gray: { bg: "#EEEBE0", border: "#E3DFD2", color: THEME.colors.textSecondary },
} as const;

type StatChipProps = {
  label: string;
  tone?: StatChipTone;
  // الأيقونة بتنكتب كدالة، عشان الشارة هي اللي تعطيها لونها
  renderIcon?: (color: string) => ReactNode;
};

export default function StatChip({ label, tone = "green", renderIcon }: StatChipProps) {
  const colors = TONES[tone];

  return (
    <View style={[styles.chip, { backgroundColor: colors.bg, borderColor: colors.border }]}>
      {renderIcon?.(colors.color)}
      <Text style={[styles.label, { color: colors.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
  },
});