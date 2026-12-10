import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type DayAzkarTileProps = {
  icon: ReactNode;
  title: string;
  count: string;
  onPress: () => void;
};

// بطاقة عمودية بالنص (الصباح، المساء...)
export function DayAzkarTile({
  icon,
  title,
  count,
  onPress,
}: DayAzkarTileProps) {
  return (
    <Pressable style={styles.dayTile} onPress={onPress}>
      {icon}
      <Text style={styles.dayTitle}>{title}</Text>
      <Text style={styles.count}>{count}</Text>
    </Pressable>
  );
}

type WorshipTileProps = {
  icon: ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
};

// بطاقة أفقية: أيقونة عاليمين ونص (المسجد، الصيام...)
export function WorshipTile({
  icon,
  title,
  subtitle,
  onPress,
}: WorshipTileProps) {
  return (
    <Pressable style={styles.worshipTile} onPress={onPress}>
      <View style={styles.iconBox}>{icon}</View>

      <View style={styles.texts}>
        <Text style={styles.worshipTitle}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}
