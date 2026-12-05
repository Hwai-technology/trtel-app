import { View, Text, Pressable, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

type SpaceCardProps = {
  badge: string;
  badgeTone: "green" | "gray";
  title: string;
  description: string;
  actionLabel: string;
  onPress: () => void;
};

const TONES = {
  green: { bg: "#DCEFE8", color: THEME.colors.primary },
  gray: { bg: "#EEEBE0", color: THEME.colors.textSecondary },
};

export default function SpaceCard({
  badge,
  badgeTone,
  title,
  description,
  actionLabel,
  onPress,
}: SpaceCardProps) {
  const tone = TONES[badgeTone];

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.body}>
        <View style={[styles.badge, { backgroundColor: tone.bg }]}>
          <Text style={[styles.badgeText, { color: tone.color }]}>{badge}</Text>
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.action}>{actionLabel}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    justifyContent: "space-between", // الفوتر دايماً بآخر البطاقة
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  body: {
    gap: 6,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
  },
  title: {
    marginTop: 4,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  description: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 20,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  footer: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EFECE3",
  },
  action: {
    alignSelf: "flex-start",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
});