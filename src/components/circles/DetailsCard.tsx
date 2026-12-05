import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

type DetailsCardProps = {
  icon?: ReactNode;
  title?: string;
  children: ReactNode;
};

export default function DetailsCard({ icon, title, children }: DetailsCardProps) {
  return (
    <View style={styles.card}>
      {title ? (
        <View style={styles.header}>
          {icon}
          <Text style={styles.title}>{title}</Text>
        </View>
      ) : null}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
  },
});