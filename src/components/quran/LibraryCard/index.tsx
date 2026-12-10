import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import {
  ArrowLeft,
  Bookmark,
  Download,
  Heart,
  PenLine,
} from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";

import { styles } from "./styles";

type StatProps = {
  icon: ReactNode;
  tint: string;
  value: string;
  label: string;
  onPress?: () => void;
};

function Stat({ icon, tint, value, label, onPress }: StatProps) {
  return (
    <Pressable style={styles.stat} onPress={onPress} disabled={!onPress}>
      <View style={[styles.statIcon, { backgroundColor: tint }]}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

type LibraryCardProps = {
  bookmarks: number;
  savedVerses: number;
  notes: number;
  downloads?: number;
  onPress?: () => void;
  actionLabel?: string;
  onBookmarksPress?: () => void;
  onSavedPress?: () => void;
  onNotesPress?: () => void;
  onDownloadsPress?: () => void;
  hideHeader?: boolean;
};

export default function LibraryCard({
  bookmarks,
  savedVerses,
  notes,
  downloads,
  onPress,
  onBookmarksPress,
  onSavedPress,
  onNotesPress,
  onDownloadsPress,
  hideHeader = false,
}: LibraryCardProps) {
  const { t, formatDigits } = useTranslation();

  return (
    <Pressable style={styles.card} onPress={onPress} disabled={!onPress}>
      {!hideHeader && (
        <View style={styles.header}>
          <Text style={styles.title}>{t("library.title")}</Text>
          <ArrowLeft size={16} color={THEME.colors.text} />
        </View>
      )}

      <View style={[styles.stats, !hideHeader && styles.statsWithHeader]}>
        <Stat
          icon={<Bookmark size={18} color="#8A5A24" fill="#8A5A24" />}
          tint="#FBEBD3"
          value={formatDigits(bookmarks)}
          label={t("library.bookmarksShort")}
          onPress={onBookmarksPress}
        />
        <Stat
          icon={<Heart size={18} color="#0B7A66" fill="#0B7A66" />}
          tint="#CDF5EA"
          value={formatDigits(savedVerses)}
          label={t("library.savedVersesShort")}
          onPress={onSavedPress}
        />
        <Stat
          icon={<PenLine size={18} color="#8B3A2E" />}
          tint="#E8E6DF"
          value={formatDigits(notes)}
          label={t("library.notesShort")}
          onPress={onNotesPress}
        />
        {downloads !== undefined ? (
          <Stat
            icon={<Download size={18} color="#1E5F74" />}
            tint="#DFF0F6"
            value={formatDigits(downloads)}
            label={t("library.downloadsShort")}
            onPress={onDownloadsPress}
          />
        ) : null}
      </View>
    </Pressable>
  );
}
