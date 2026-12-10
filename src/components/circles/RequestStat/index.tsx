import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type RequestStatProps = {
  label: string;
  value: number;
  color: string;
};

export default function RequestStat({ label, value, color }: RequestStatProps) {
  return (
    <View style={styles.box}>
      <Text style={[styles.label, { color }]}>{label}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
    </View>
  );
}
