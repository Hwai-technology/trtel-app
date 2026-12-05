import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

type MiniStatProps = {
  icon: ReactNode;
  label: string;
  value: string;
  valueColor?: string;
};

export default function MiniStat({ icon, label, value, valueColor }: MiniStatProps) {
  return (
    <View style={styles.box}>
      <View style={styles.labelRow}>
        {icon}
        <Text style={styles.label}>{label}</Text>
      </View>

      <Text style={[styles.value, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    gap: 6,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#F5F3EA",
  },
  labelRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  value: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    color: THEME.colors.text,
    textAlign: "right",
  },
});