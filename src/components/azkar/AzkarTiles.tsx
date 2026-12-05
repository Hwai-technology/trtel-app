import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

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

const styles = StyleSheet.create({
  dayTile: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  dayTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.text,
  },
  count: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },

  worshipTile: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E3F1EC",
  },
  texts: {
    flex: 1,
    alignItems: "flex-end",
    gap: 2,
  },
  worshipTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.text,
    textAlign: "right",
  },
  subtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 10,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});
