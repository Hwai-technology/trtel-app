import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { X } from "lucide-react-native";

import type { Ayah } from "@/constants/mushaf";
import { SURAHS } from "@/constants/surahs";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";

interface MushafPageAyahsModalProps {
  visible: boolean;
  pageNumber: number;
  ayahs: Ayah[];
  onClose: () => void;
  onSelectAyah: (ayah: Ayah) => void;
}

export default function MushafPageAyahsModal({
  visible,
  pageNumber,
  ayahs,
  onClose,
  onSelectAyah,
}: MushafPageAyahsModalProps) {
  const { t, formatDigits, rowDirection, textAlign } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={[styles.header, { flexDirection: rowDirection }]}>
            <Text style={[styles.title, { textAlign }]}>
              {t("quran.pageAyahsTitle", { page: formatDigits(pageNumber) })}
            </Text>
            <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
              <X size={18} color={THEME.colors.textSecondary} />
            </Pressable>
          </View>
          <Text style={[styles.hint, { textAlign }]}>
            {t("quran.pageAyahsHint")}
          </Text>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          >
            {ayahs.map((ayah) => {
              const surahName =
                SURAHS.find((s) => s.id === ayah.surahId)?.name ?? "";
              return (
                <Pressable
                  key={`${ayah.surahId}-${ayah.number}`}
                  style={styles.ayahRow}
                  onPress={() => {
                    onClose();
                    onSelectAyah(ayah);
                  }}
                >
                  <View style={[styles.metaRow, { flexDirection: rowDirection }]}>
                    <Text style={styles.surahBadge}>{surahName}</Text>
                    <View style={styles.numBadge}>
                      <Text style={styles.numText}>
                        {formatDigits(ayah.number)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.ayahText} numberOfLines={3}>
                    {ayah.text}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "74%",
    backgroundColor: THEME.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 10,
  },
  header: {
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#EFECE0",
    alignItems: "center",
    justifyContent: "center",
  },
  hint: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  list: {
    gap: 10,
    paddingVertical: 4,
  },
  ayahRow: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E8E3D5",
    padding: 12,
    gap: 6,
  },
  metaRow: {
    alignItems: "center",
    justifyContent: "space-between",
  },
  surahBadge: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  numBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "#E3F2ED",
  },
  numText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.primary,
  },
  ayahText: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 18,
    lineHeight: 30,
    color: THEME.colors.text,
    textAlign: "right",
    writingDirection: "rtl",
  },
});
