import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type DuaCollectionCardProps = {
  icon: ReactNode;
  iconTint: string;
  title: string;
  countLabel: string;
  previewText: string;
  previewSource: string;
  onPress: () => void;
};

export default function DuaCollectionCard({
  icon,
  iconTint,
  title,
  countLabel,
  previewText,
  previewSource,
  onPress,
}: DuaCollectionCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View style={[styles.iconBox, { backgroundColor: iconTint }]}>{icon}</View>
          <Text style={styles.title}>{title}</Text>
        </View>

        <View style={styles.countChip}>
          <Text style={styles.countText}>{countLabel}</Text>
        </View>
      </View>

      <View style={styles.preview}>
        <Text style={styles.previewText} numberOfLines={3}>
          {`«${previewText}»`}
        </Text>
        <Text style={styles.source}>{previewSource}</Text>
      </View>
    </Pressable>
  );
}
