import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import {
  MoreVertical,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Clock,
} from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import { formatNoteDate } from "../../../utils/date";
import type { Note } from "../../../context/NotesContext";
import AyahQuote from "../AyahQuote";

import { styles } from "./styles";

// ألوان من التصميم (بدّليها بألوان الثيم إذا موجودة)
const BROWN = "#8A5A24";
const OLIVE = "#6B5A2E";
const QUOTE_BG = "#F6F1E6";
const FOOTER_BG = "#F8F5EC";
const BUTTON_CREAM = "#F6F3EA";

// الملاحظة الأطول من هيك بيظهر لها "عرض المزيد"
const LONG_NOTE_LENGTH = 140;

type NoteCardProps = {
  note: Note;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenInMushaf: () => void;
};

export default function NoteCard({
  note,
  menuOpen,
  onToggleMenu,
  onEdit,
  onDelete,
  onOpenInMushaf,
}: NoteCardProps) {
  const { t, formatDigits, locale } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const isLong = note.text.length > LONG_NOTE_LENGTH;

  return (
    <View style={styles.card}>
      <View style={styles.body}>
        {/* الهيدر */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <View style={styles.dot} />
            <Text style={styles.title}>
              {`${t("quran.surahPrefix", { name: note.surahName })} · ${t("quran.ayahPrefix", { number: formatDigits(note.ayahNumber) })}`}
            </Text>
          </View>

          <Pressable
            style={styles.menuButton}
            onPress={onToggleMenu}
            hitSlop={8}
          >
            <MoreVertical size={18} color={THEME.colors.textSecondary} />
          </Pressable>
        </View>

     <AyahQuote text={note.ayahText} page={note.page} juz={note.juz} />

        {/* الملاحظة */}
        <Text style={styles.noteText} numberOfLines={expanded ? undefined : 3}>
          {note.text}
        </Text>

        {isLong && (
          <Pressable
            style={styles.moreButton}
            onPress={() => setExpanded((v) => !v)}
          >
            <Text style={styles.moreText}>
              {expanded ? t("quran.showLess") : t("quran.showMore")}
            </Text>
            {expanded ? (
              <ChevronUp size={14} color={BROWN} />
            ) : (
              <ChevronDown size={14} color={BROWN} />
            )}
          </Pressable>
        )}
      </View>

      <View style={styles.footer}>
        <View style={styles.footerGroup}>
          <Clock size={14} color={THEME.colors.textSecondary} />
          <Text style={styles.footerText}>
            {t("quran.lastUpdated", { date: formatNoteDate(note.updatedAt, locale) })}
          </Text>
        </View>

        <Pressable style={styles.footerGroup} onPress={onOpenInMushaf}>
          <BookOpen size={14} color={THEME.colors.primary} />
          <Text style={styles.openText}>{t("quran.openInMushaf")}</Text>
        </Pressable>
      </View>

      {menuOpen && (
        <View style={styles.menu}>
          <Pressable style={styles.menuItem} onPress={onEdit}>
            <Text style={[styles.menuText, styles.editText]}>
              {t("quran.editNote")}
            </Text>
          </Pressable>

          <View style={styles.menuDivider} />

          <Pressable style={styles.menuItem} onPress={onDelete}>
            <Text style={[styles.menuText, styles.deleteText]}>
              {t("quran.deleteNote")}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
