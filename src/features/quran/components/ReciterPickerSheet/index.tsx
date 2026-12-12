import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Play, Search, Sparkles, X } from "lucide-react-native";

import AppBottomSheet from "@/shared/ui/AppBottomSheet";
import AppChipTabs from "@/shared/ui/AppChipTabs";
import AppInput from "@/shared/ui/AppInput";
import { SURAHS } from "@/constants/surahs";
import { THEME } from "@/constants/theme";
import { useQuranAudio } from "@/context/QuranAudioContext";
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/i18n";
import {
  getReciterMoshafs,
  matchesRiwayahFilter,
  type Reciter,
  type ReciterMoshaf,
  type RiwayahFilter,
} from "@/services/recitersApi";
import { normalizeArabic } from "@/utils/arabic";

import ReciterPickerCard from "./ReciterPickerCard";
import { styles } from "./styles";

type Props = {
  visible: boolean;
  surahId: number | null;
  /** Optional starting ayah number on the user's current Mushaf page */
  startAyahNumber?: number | null;
  onClose: () => void;
};

type PickerItem = {
  reciter: Reciter;
  moshafs: ReciterMoshaf[];
};

const RIWAYAH_KEYS: { key: TranslationKey; value: RiwayahFilter }[] = [
  { key: "reciters.riwayahAll", value: "all" },
  { key: "reciters.riwayahHafs", value: "hafs" },
  { key: "reciters.riwayahWarsh", value: "warsh" },
  { key: "reciters.riwayahQaloon", value: "qaloon" },
  { key: "reciters.riwayahMujawwad", value: "mujawwad" },
  { key: "reciters.riwayahMuallim", value: "muallim" },
  { key: "reciters.riwayahOther", value: "other" },
];

export default function ReciterPickerSheet({
  visible,
  surahId,
  startAyahNumber,
  onClose,
}: Props) {
  const { t, formatDigits } = useTranslation();
  const {
    reciters,
    loadingReciters,
    favoriteReciterIds,
    selectedRecitation,
    error,
    clearError,
    playSurah,
    playFromAyah,
  } = useQuranAudio();

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "favorites">("all");
  const [riwayahFilter, setRiwayahFilter] = useState<RiwayahFilter>("all");
  const [startMode, setStartMode] = useState<"fromAyah" | "fromStart">(
    "fromAyah",
  );

  const hasStartAyah = Boolean(startAyahNumber && startAyahNumber > 1);

  const surah = useMemo(
    () => SURAHS.find((s) => s.id === surahId) ?? null,
    [surahId],
  );
  const surahTitle = surah
    ? surah.name.startsWith("سورة")
      ? surah.name
      : `سورة ${surah.name}`
    : "";

  // Exact match only from canonical selectedRecitation — never silently substitutes another Riwayah
  const lastUsed = useMemo(() => {
    if (!selectedRecitation || !surahId) return null;
    if (!selectedRecitation.moshaf.surahList.includes(surahId)) {
      return null;
    }
    return {
      reciter: selectedRecitation.reciter,
      moshaf: selectedRecitation.moshaf,
    };
  }, [selectedRecitation, surahId]);

  const items = useMemo<PickerItem[]>(() => {
    if (!surahId) return [];
    const needle = normalizeArabic(query.trim());
    const result: PickerItem[] = [];

    for (const reciter of reciters) {
      if (tab === "favorites" && !favoriteReciterIds.includes(reciter.id)) {
        continue;
      }
      const matchingMoshafs = getReciterMoshafs(reciter).filter((m) => {
        if (m.surahList.length > 0 && !m.surahList.includes(surahId)) {
          return false;
        }
        return matchesRiwayahFilter(m.name, riwayahFilter);
      });
      if (matchingMoshafs.length === 0) continue;

      if (needle) {
        const hay = normalizeArabic(
          `${reciter.name} ${matchingMoshafs.map((m) => m.name).join(" ")}`,
        );
        if (!hay.includes(needle)) continue;
      }
      result.push({ reciter, moshafs: matchingMoshafs });
    }
    return result;
  }, [favoriteReciterIds, query, reciters, riwayahFilter, surahId, tab]);

  const handleSelect = (reciter: Reciter, moshaf: ReciterMoshaf) => {
    if (!surahId) return;
    onClose();
    if (hasStartAyah && startMode === "fromAyah" && startAyahNumber) {
      void playFromAyah(surahId, startAyahNumber, { reciter, moshaf });
    } else {
      void playSurah(reciter, surahId, moshaf);
    }
  };

  return (
    <AppBottomSheet visible={visible && Boolean(surahId)} onClose={onClose}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.headerTexts}>
            <Text style={styles.title}>{t("reciters.pickerTitle")}</Text>
            <Text style={styles.subtitle}>
              {t("reciters.pickerSubtitle", { surah: surahTitle })}
            </Text>
          </View>
          <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={8}>
            <X size={18} color={THEME.colors.textSecondary} />
          </Pressable>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={clearError} hitSlop={6}>
              <X size={14} color={THEME.colors.errorText} />
            </Pressable>
          </View>
        ) : null}

        {hasStartAyah && startAyahNumber ? (
          <View style={styles.startModeRow}>
            <Pressable
              style={[
                styles.startModeBtn,
                startMode === "fromAyah" && styles.startModeBtnActive,
              ]}
              onPress={() => setStartMode("fromAyah")}
            >
              <Text
                style={[
                  styles.startModeText,
                  startMode === "fromAyah" && styles.startModeTextActive,
                ]}
                numberOfLines={1}
              >
                {t("quran.startFromPageAyah", {
                  ayah: formatDigits(startAyahNumber),
                })}
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.startModeBtn,
                startMode === "fromStart" && styles.startModeBtnActive,
              ]}
              onPress={() => setStartMode("fromStart")}
            >
              <Text
                style={[
                  styles.startModeText,
                  startMode === "fromStart" && styles.startModeTextActive,
                ]}
                numberOfLines={1}
              >
                {t("quran.startFromSurahBeginning")}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {lastUsed && surahId ? (
          <Pressable
            style={styles.quickCard}
            onPress={() => handleSelect(lastUsed.reciter, lastUsed.moshaf)}
          >
            <View style={styles.quickRight}>
              <View style={styles.quickIcon}>
                <Sparkles size={16} color={THEME.colors.primary} />
              </View>
              <View style={styles.quickTexts}>
                <Text style={styles.quickLabel}>{t("reciters.lastChosen")}</Text>
                <Text style={styles.quickName} numberOfLines={1}>
                  {lastUsed.reciter.name}
                </Text>
                <Text style={styles.quickRiwayah} numberOfLines={1}>
                  {lastUsed.moshaf.name}
                </Text>
              </View>
            </View>
            <View style={styles.quickPlayBtn}>
              <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
            </View>
          </Pressable>
        ) : null}

        <AppInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("reciters.pickerSearchPlaceholder")}
          icon={<Search size={18} color={THEME.colors.textSecondary} />}
        />

        <AppChipTabs
          options={[
            { label: t("reciters.all"), value: "all", count: reciters.length },
            {
              label: t("reciters.favorites"),
              value: "favorites",
              count: favoriteReciterIds.length,
            },
          ]}
          value={tab}
          onChange={(v) => setTab(v as "all" | "favorites")}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.riwayahRow}
          style={styles.riwayahScroll}
        >
          {RIWAYAH_KEYS.map((opt) => {
            const active = riwayahFilter === opt.value;
            return (
              <Pressable
                key={opt.value}
                style={[styles.riwayahChip, active && styles.riwayahChipActive]}
                onPress={() => setRiwayahFilter(opt.value)}
              >
                <Text
                  style={[
                    styles.riwayahChipText,
                    active && styles.riwayahChipTextActive,
                  ]}
                >
                  {t(opt.key)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <FlatList
          data={items}
          keyExtractor={(item) => String(item.reciter.id)}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            loadingReciters ? (
              <ActivityIndicator
                style={{ marginVertical: 28 }}
                color={THEME.colors.primary}
              />
            ) : (
              <Text style={styles.emptyText}>{t("reciters.pickerEmpty")}</Text>
            )
          }
          renderItem={({ item }) =>
            surahId ? (
              <ReciterPickerCard
                surahId={surahId}
                reciter={item.reciter}
                moshafs={item.moshafs}
                onSelect={handleSelect}
              />
            ) : null
          }
        />
      </View>
    </AppBottomSheet>
  );
}
