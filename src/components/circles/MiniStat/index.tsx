import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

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
