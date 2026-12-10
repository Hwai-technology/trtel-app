import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type InfoRowProps = {
  icon: ReactNode;
  label: string;
  value: string;
  trailing?: string; // شارة عاليسار (مثل "أسبوعياً")
};

export default function InfoRow({ icon, label, value, trailing }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.iconBox}>{icon}</View>

      <View style={styles.texts}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>

      {trailing ? (
        <View style={styles.chip}>
          <Text style={styles.chipText}>{trailing}</Text>
        </View>
      ) : null}
    </View>
  );
}
