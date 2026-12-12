import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Download,
  Heart,
  Pause,
  Play,
  Search,
  WifiOff,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { trackKey, useQuranAudio } from "@/context/QuranAudioContext";
import { useTranslation } from "@/context/SettingsContext";
import {
  getReciterMoshafs,
  type Reciter,
  type ReciterMoshaf,
} from "@/services/recitersApi";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/shared/ui/AppBar";
import AppInput from "@/shared/ui/AppInput";

import { filterReciterSurahs } from "./helpers";
import MiniPlayer from "./MiniPlayer";
import { styles } from "./styles";

const logo = (
  <Image
    source={require("../../../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function ReciterSurahsView({
  reciter,
  initialMoshaf,
  onBackToList,
}: {
  reciter: Reciter;
  initialMoshaf?: ReciterMoshaf;
  onBackToList: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t, formatDigits } = useTranslation();
  const moshafs = useMemo(() => getReciterMoshafs(reciter), [reciter]);
  const [selectedMoshaf, setSelectedMoshaf] = useState<ReciterMoshaf>(
    initialMoshaf ?? moshafs[0],
  );
  const [surahQuery, setSurahQuery] = useState("");

  useEffect(() => {
    setSelectedMoshaf(initialMoshaf ?? moshafs[0]);
  }, [reciter.id, initialMoshaf, moshafs]);

  const {
    downloadingKey,
    currentTrack,
    isPlaying,
    isBuffering,
    error,
    selectRecitation,
    toggleFavoriteReciter,
    isFavoriteReciter,
    toggleSavedRecording,
    isSavedRecording,
    downloadSurah,
    deleteDownload,
    isDownloaded,
    playSurah,
    togglePlayPause,
    stopAudio,
  } = useQuranAudio();

  const surahs = useMemo(
    () => filterReciterSurahs(reciter, surahQuery, selectedMoshaf),
    [reciter, surahQuery, selectedMoshaf],
  );
  const isFav = isFavoriteReciter(reciter.id);
  const bottomSpace = currentTrack ? 96 : 24;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={reciter.name}
        subtitle={`${selectedMoshaf.name} · ${t("reciters.surahTotal", { count: formatDigits(selectedMoshaf.surahTotal) })}`}
        onBack={onBackToList}
        logo={logo}
      />

      <View style={[styles.topControls, contentContainer]}>
        <View style={styles.reciterBanner}>
          <Pressable style={styles.backToListBtn} onPress={onBackToList}>
            <ChevronRight size={16} color={THEME.colors.primary} />
            <Text style={styles.backToListText}>{t("reciters.allReciters")}</Text>
          </Pressable>

          <Pressable
            style={[styles.favPill, isFav && styles.favPillActive]}
            onPress={() => toggleFavoriteReciter(reciter.id)}
          >
            <Heart
              size={14}
              color={isFav ? "#FFFFFF" : THEME.colors.primary}
              fill={isFav ? "#FFFFFF" : "none"}
            />
            <Text
              style={[styles.favPillText, isFav && styles.favPillTextActive]}
            >
              {isFav ? t("reciters.favoriteReciter") : t("reciters.addFavorite")}
            </Text>
          </Pressable>
        </View>

        {moshafs.length > 1 ? (
          <View style={styles.moshafSection}>
            <Text style={styles.moshafSectionLabel}>
              {t("reciters.selectRiwayah", { count: formatDigits(moshafs.length) })}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.moshafChipsRow}
            >
              {moshafs.map((m) => {
                const active = m.id === selectedMoshaf.id;
                return (
                  <Pressable
                    key={m.id}
                    style={[
                      styles.moshafChip,
                      active && styles.moshafChipActive,
                    ]}
                    onPress={() => {
                      setSelectedMoshaf(m);
                      selectRecitation(reciter.id, m.id);
                    }}
                  >
                    <Text
                      style={[
                        styles.moshafChipText,
                        active && styles.moshafChipTextActive,
                      ]}
                    >
                      {`${m.name} (${formatDigits(m.surahTotal)})`}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        <AppInput
          value={surahQuery}
          onChangeText={setSurahQuery}
          placeholder={t("reciters.searchSurahPlaceholder")}
          icon={<Search size={18} color={THEME.colors.textSecondary} />}
        />

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
      </View>

      <FlatList
        data={surahs}
        keyExtractor={(item) => `${selectedMoshaf.id}-${item.id}`}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.listContent,
          contentContainer,
          { paddingBottom: insets.bottom + bottomSpace },
        ]}
        renderItem={({ item }) => {
          const key = trackKey(reciter.id, item.id, selectedMoshaf.id);
          const playing = currentTrack?.key === key && isPlaying;
          const bufferingThis = currentTrack?.key === key && isBuffering;
          const downloading = downloadingKey === key;
          const downloaded = isDownloaded(
            reciter.id,
            item.id,
            selectedMoshaf.id,
          );
          const saved = isSavedRecording(
            reciter.id,
            item.id,
            selectedMoshaf.id,
          );

          return (
            <View style={[styles.surahRow, playing && styles.surahRowActive]}>
              <Pressable
                style={styles.surahMain}
                onPress={() => void playSurah(reciter, item.id, selectedMoshaf)}
              >
                <View
                  style={[
                    styles.playCircle,
                    playing && styles.playCircleActive,
                  ]}
                >
                  {bufferingThis ? (
                    <ActivityIndicator
                      size="small"
                      color={playing ? "#FFFFFF" : THEME.colors.primary}
                    />
                  ) : playing ? (
                    <Pause size={15} color="#FFFFFF" fill="#FFFFFF" />
                  ) : (
                    <Play
                      size={15}
                      color={THEME.colors.primary}
                      fill={THEME.colors.primary}
                    />
                  )}
                </View>

                <View style={styles.surahTexts}>
                  <Text style={styles.surahTitle}>
                    {`${formatDigits(item.id)}. ${item.name}`}
                  </Text>
                  <View style={styles.surahMetaRow}>
                    <Text style={styles.surahMeta}>
                      {item.type === "makki"
                        ? t("quran.makki")
                        : t("quran.madani")}
                    </Text>
                    {downloaded ? (
                      <View style={styles.offlineTag}>
                        <WifiOff size={10} color={THEME.colors.primary} />
                        <Text style={styles.offlineTagText}>
                          {t("reciters.availableOffline")}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </Pressable>

              <View style={styles.surahActions}>
                <Pressable
                  style={[styles.iconAction, saved && styles.iconActionSaved]}
                  onPress={() =>
                    toggleSavedRecording(reciter, item.id, selectedMoshaf)
                  }
                >
                  <Bookmark
                    size={16}
                    color={saved ? "#8A6320" : THEME.colors.textSecondary}
                    fill={saved ? "#8A6320" : "none"}
                  />
                </Pressable>

                <Pressable
                  style={[
                    styles.iconAction,
                    downloaded && styles.iconActionDownloaded,
                  ]}
                  disabled={downloading}
                  onPress={() =>
                    downloaded
                      ? deleteDownload(key)
                      : void downloadSurah(reciter, item.id, selectedMoshaf)
                  }
                >
                  {downloading ? (
                    <ActivityIndicator
                      size="small"
                      color={THEME.colors.primary}
                    />
                  ) : downloaded ? (
                    <CheckCircle2 size={16} color={THEME.colors.primary} />
                  ) : (
                    <Download size={16} color={THEME.colors.primary} />
                  )}
                </Pressable>
              </View>
            </View>
          );
        }}
      />

      {currentTrack ? (
        <MiniPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          isBuffering={isBuffering}
          bottomInset={insets.bottom}
          onTogglePlayPause={togglePlayPause}
          onStop={stopAudio}
        />
      ) : null}
    </SafeAreaView>
  );
}
