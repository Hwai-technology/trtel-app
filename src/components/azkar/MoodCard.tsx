import { Text, Pressable, StyleSheet } from "react-native";
import { ArrowUpLeft } from "lucide-react-native";

import { THEME } from "../../constants/theme";

type MoodCardProps = {
  title: string;
  subtitle: string;
  onPress: () => void;
};

export default function MoodCard({ title, subtitle, onPress }: MoodCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <ArrowUpLeft size={16} color={THEME.colors.primary} style={styles.arrow} />

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 4,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#F3F0E6",
  },
  arrow: {
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
  subtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});