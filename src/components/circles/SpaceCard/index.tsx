import { View, Text, Pressable, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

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
