import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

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

const styles = StyleSheet.create({
  box: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
  },
  value: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 26,
  },
});