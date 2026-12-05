import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

const BROWN = "#8A5A24";

type PortalCardProps = {
  badge: string;
  title: string;
  description: string;
};

export default function PortalCard({ badge, title, description }: PortalCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.badge}>
        <View style={styles.dot} />
        <Text style={styles.badgeText}>{badge}</Text>
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "flex-end",
    gap: 10,
    padding: 18,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  badge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "#F5E6C4",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#C9A24D",
  },
  badgeText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: BROWN,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 20,
    color: THEME.colors.text,
    textAlign: "right",
  },
  description: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 24,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});