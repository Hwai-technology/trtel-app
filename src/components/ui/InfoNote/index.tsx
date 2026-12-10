import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type InfoNoteProps = {
  icon: ReactNode;
  text: string;
};

export default function InfoNote({ icon, text }: InfoNoteProps) {
  return (
    <View style={styles.box}>
      <View style={styles.icon}>{icon}</View>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}
