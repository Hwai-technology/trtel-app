import { Pressable, StyleSheet, Text, View } from "react-native";
import { BookOpenCheck, ExternalLink } from "lucide-react-native";

import { openSafeHttpsUrl } from "@/core/security/safeUrl";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";

export interface ContentSourceBadgeProps {
  label: string;
  sourceName: string;
  url: string;
  note?: string;
}

/**
 * Displays verified inline source attribution directly alongside Quran, Tafsir,
 * Hadith, Adhkar, or Book content in compliance with IslamHouse / QuranEnc / HadeethEnc terms.
 */
export default function ContentSourceBadge({
  label,
  sourceName,
  url,
  note,
}: ContentSourceBadgeProps) {
  const { rowDirection, textAlign, writingDirection } = useTranslation();

  return (
    <Pressable
      onPress={() => void openSafeHttpsUrl(url)}
      style={styles.card}
      accessibilityRole="link"
      accessibilityLabel={`${label} ${sourceName}`}
    >
      <View style={[styles.topRow, { flexDirection: rowDirection }]}>
        <BookOpenCheck size={14} color={THEME.colors.primary} />
        <Text
          style={[styles.label, { textAlign, writingDirection }]}
          numberOfLines={2}
        >
          {label}{" "}
          <Text style={styles.sourceName}>{sourceName}</Text>
        </Text>
        <ExternalLink size={12} color={THEME.colors.primary} />
      </View>
      {note ? (
        <Text style={[styles.note, { textAlign, writingDirection }]}>
          {note}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#F6F9F7",
    borderWidth: 1,
    borderColor: "#D6E6DF",
    borderRadius: THEME.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 4,
  },
  topRow: {
    alignItems: "center",
    gap: 6,
  },
  label: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    color: "#3F544D",
  },
  sourceName: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.primary,
  },
  note: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    lineHeight: 17,
    color: "#5E716B",
  },
});
