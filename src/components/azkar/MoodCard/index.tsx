import { Text, Pressable, StyleSheet } from "react-native";
import { ArrowUpLeft } from "lucide-react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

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
