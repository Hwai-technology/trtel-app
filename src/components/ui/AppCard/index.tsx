import { View, StyleSheet } from "react-native";
import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type CardVariant =
  | "default"
  | "morning"
  | "evening"
  | "info"
  | "error"
  | "warning"
  | "gold";

type AppCardProps = {
  children: React.ReactNode;
  variant?: CardVariant;
};

export default function AppCard({
  children,
  variant = "default",
}: AppCardProps) {
  return <View style={[styles.card, styles[variant]]}>{children}</View>;
}

export function AppCardContent({ children }: { children: React.ReactNode }) {
  return <View style={styles.cardContent}>{children}</View>;
}
