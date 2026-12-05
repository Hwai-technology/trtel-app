import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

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

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
  },
  countChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#EEEBE0",
  },
  countText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  preview: {
    gap: 8,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#F6F4EA",
  },
  previewText: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 18,
    lineHeight: 34,
    color: THEME.colors.primary,
    textAlign: "right",
  },
  source: {
    alignSelf: "flex-start",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});