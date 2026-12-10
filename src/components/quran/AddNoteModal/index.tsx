import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { X, Check } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import AppModal from "../../ui/AppModal";
import AppButton from "../../ui/AppButton";
import AppTextArea from "../../ui/AppTextArea";
import AyahPreview from "../AyahPreview";

import { styles } from "./styles";

const NOTE_MAX_LENGTH = 500;

type AddNoteModalProps = {
  visible: boolean;
  onClose: () => void;
  surahName: string;
  ayahNumber: number;
  ayahText: string;
  onSave: (note: string) => void;
  initialNote?: string;
  title?: string;
  saveLabel?: string;
};

export default function AddNoteModal({
  visible,
  onClose,
  surahName,
  ayahNumber,
  ayahText,
  onSave,
  initialNote = "",
  title,
  saveLabel,
}: AddNoteModalProps) {
  const { t, formatDigits } = useTranslation();
  const [note, setNote] = useState(initialNote);

  useEffect(() => {
    if (visible) setNote(initialNote);
  }, [visible, initialNote]);

  const canSave = note.trim().length > 0;

  return (
    <AppModal visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text style={styles.title}>{title ?? t("quran.addNote")}</Text>
          <Text style={styles.subtitle}>
            {`${t("quran.surahPrefix", { name: surahName })} · ${t("quran.ayahLabel", { number: formatDigits(ayahNumber) })}`}
          </Text>
        </View>

        <Pressable style={styles.closeButton} onPress={onClose}>
          <X size={18} color={THEME.colors.text} />
        </Pressable>
      </View>

      <View style={styles.section}>
        <AyahPreview text={ayahText} />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>{t("quran.noteLabel")}</Text>

        <View style={styles.field}>
          <AppTextArea
            value={note}
            onChangeText={setNote}
            placeholder={t("quran.notePlaceholder")}
            maxLength={NOTE_MAX_LENGTH}
            autoFocus
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppButton
          title={saveLabel ?? t("quran.saveNote")}
          onPress={() => onSave(note.trim())}
          disabled={!canSave}
          icon={<Check size={18} color={canSave ? "#FFFFFF" : "#b3bdbb"} />}
        />
      </View>
    </AppModal>
  );
}
