import { View, Text, StyleSheet } from "react-native";

import { THEME } from "@/constants/theme";
import { STATUS_LABEL_KEYS, type CircleStatus } from "@/constants/circles";
import { useTranslation } from "@/context/SettingsContext";

import { styles } from "./styles";

const TONES: Record<CircleStatus, { bg: string; border: string; color: string }> = {
  accepted: { bg: "#DCEFE8", border: "#BFE0D3", color: THEME.colors.primary },
  available: { bg: "#EEF5F3", border: "#CFE3DC", color: "#2F6F5C" },
  pending: { bg: "#F5E6C4", border: "#EBD6A0", color: "#8A5A24" },
  rejected: { bg: "#FFF0F0", border: "#F7D0D0", color: "#B3262D" },
  owner: { bg: "#FEF3C7", border: "#F59E0B", color: "#92400E" },
  admin: { bg: "#EEF2FF", border: "#A5B4FC", color: "#3730A3" },
};

type StatusChipProps = {
  status: CircleStatus;
  large?: boolean;
  withDot?: boolean;
};

export default function StatusChip({ status, large = false, withDot = false }: StatusChipProps) {
  const { t } = useTranslation();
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
        {t(STATUS_LABEL_KEYS[status])}
      </Text>
    </View>
  );
}
