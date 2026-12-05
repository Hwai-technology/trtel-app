import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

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

const styles = StyleSheet.create({
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#F7F5EC",
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DDE9E3",
  },
  texts: {
    flex: 1,
    alignItems: "flex-end",
    gap: 2,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  value: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#DDE9E3",
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});