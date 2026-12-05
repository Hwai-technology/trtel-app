import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";
import { STATUS_LABELS, type CircleStatus } from "../../constants/circles";

const TONES: Record<CircleStatus, { bg: string; border: string; color: string }> = {
    accepted: { bg: "#DCEFE8", border: "#BFE0D3", color: THEME.colors.primary },
    available: { bg: "#DCEFE8", border: "#BFE0D3", color: THEME.colors.primary },
    pending: { bg: "#F5E6C4", border: "#EBD6A0", color: "#8A5A24" },
     rejected: {
    bg: "#FFF0F0",
    border: "#F7D0D0",
    color: "#B3262D",
  },
};

type StatusChipProps = {
  status: CircleStatus;
  large?: boolean; // أكبر شوي (للتفاصيل)
  withDot?: boolean;
};

export default function StatusChip({ status, large = false, withDot = false }: StatusChipProps) {
  const tone = TONES[status];

  return (
    <View
      style={[
        styles.chip,
        large && styles.chipLarge,
        { backgroundColor: tone.bg, borderColor: tone.border },
      ]}
    >
      {withDot && <View style={[styles.dot, { backgroundColor: tone.color }]} />}

      <Text style={[styles.text, large && styles.textLarge, { color: tone.color }]}>
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  chipLarge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
  },
  textLarge: {
    fontSize: 12,
  },
});