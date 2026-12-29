import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { X, BookOpen } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import AppModal from "@/shared/ui/AppModal";
import ContentSourceBadge from "@/shared/ui/ContentSourceBadge";

import { styles } from "./styles";

const BROWN = "#8A5A24";

type TafsirModalProps = {
  visible: boolean;
  onClose: () => void;
  sourceName: string;
  surahName: string;
  ayahNumber: number;
  ayahText: string;
  tafsir: string | null;
};

export default function TafsirModal({
  visible,
  onClose,
  sourceName,
  surahName,
  ayahNumber,
  ayahText,
  tafsir,
}: TafsirModalProps) {
  const { t, formatDigits } = useTranslation();
  return (
    <AppModal visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <BookOpen size={18} color={BROWN} />
          </View>

          <View style={styles.titles}>
            <Text style={styles.title}>{sourceName}</Text>
            <Text style={styles.subtitle}>
              {`${t("quran.surahPrefix", { name: surahName })} · ${t("quran.ayahPrefix", { number: formatDigits(ayahNumber) })}`}
            </Text>
          </View>
        </View>

        <Pressable style={styles.closeButton} onPress={onClose}>
          <X size={18} color={THEME.colors.text} />
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.box}>
          <Text style={styles.ayah}>{`«${ayahText}»`}</Text>

          {tafsir ? (
            <Text style={styles.tafsir}>{tafsir}</Text>
          ) : (
            <Text style={styles.empty}>{t("quran.tafsirUnavailable")}</Text>
          )}
        </View>

        <View style={{ marginTop: 12 }}>
          <ContentSourceBadge
            label={`${sourceName} · ${t("sources.sourceLabel")}`}
            sourceName="QuranEnc.com"
            url="https://quranenc.com"
            note={t("sources.tafsirInlineNote")}
          />
        </View>
      </ScrollView>
    </AppModal>
  );
}
