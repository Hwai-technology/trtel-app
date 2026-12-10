import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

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
