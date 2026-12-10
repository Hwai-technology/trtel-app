import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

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
