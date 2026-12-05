import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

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

const styles = StyleSheet.create({
  box: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#E8F3EE",
    borderWidth: 1,
    borderColor: "#CFE6DC",
  },
  icon: {
    paddingTop: 2,
  },
  text: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 22,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});