import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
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
import type { Reciter } from "@/services/recitersApi";
import { useResponsive } from "@/hooks/useResponsive";
import { toArabicDigits } from "@/utils/arabic";
import AppBar from "@/components/ui/AppBar";
import AppInput from "@/components/ui/AppInput";

import { filterReciterSurahs } from "./helpers";
import MiniPlayer from "./MiniPlayer";
import { styles } from "./styles";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function ReciterSurahsView({
  reciter,
  onBackToList,
}: {
  reciter: Reciter;
  onBackToList: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const [surahQuery, setSurahQuery] = useState("");
  const {
    downloadingKey,
    currentTrack,
    isPlaying,
    error,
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
    () => filterReciterSurahs(reciter, surahQuery),
    [reciter, surahQuery],
  );
  const isFav = isFavoriteReciter(reciter.id);
  const bottomSpace = currentTrack ? 96 : 24;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={reciter.name}
        subtitle={`${reciter.moshaf.name} · ${toArabicDigits(reciter.moshaf.surahTotal)} سورة`}
        onBack={onBackToList}
        logo={logo}
      />

      <View style={[styles.topControls, contentContainer]}>
        <View style={styles.reciterBanner}>
          <Pressable style={styles.backToListBtn} onPress={onBackToList}>
            <ChevronRight size={16} color={THEME.colors.primary} />
            <Text style={styles.backToListText}>كل القرّاء</Text>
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
              {isFav ? "قارئ مفضل" : "أضف للمفضلة"}
            </Text>
          </Pressable>
        </View>

        <AppInput
          value={surahQuery}
          onChangeText={setSurahQuery}
          placeholder="ابحث عن سورة للاستماع أو التنزيل..."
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
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.listContent,
          contentContainer,
          { paddingBottom: insets.bottom + bottomSpace },
        ]}
        renderItem={({ item }) => {
          const key = trackKey(reciter.id, item.id);
          const playing = currentTrack?.key === key && isPlaying;
          const downloading = downloadingKey === key;
          const downloaded = isDownloaded(reciter.id, item.id);
          const saved = isSavedRecording(reciter.id, item.id);

          return (
            <View style={[styles.surahRow, playing && styles.surahRowActive]}>
              <Pressable
                style={styles.surahMain}
                onPress={() => void playSurah(reciter, item.id)}
              >
                <View
                  style={[
                    styles.playCircle,
                    playing && styles.playCircleActive,
                  ]}
                >
                  {playing ? (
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
                    {`${toArabicDigits(item.id)}. ${item.name}`}
                  </Text>
                  <View style={styles.surahMetaRow}>
                    <Text style={styles.surahMeta}>
                      {item.type === "makki" ? "مكية" : "مدنية"}
                    </Text>
                    {downloaded ? (
                      <View style={styles.offlineTag}>
                        <WifiOff size={10} color={THEME.colors.primary} />
                        <Text style={styles.offlineTagText}>
                          متاحة بدون إنترنت
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </Pressable>

              <View style={styles.surahActions}>
                <Pressable
                  style={[styles.iconAction, saved && styles.iconActionSaved]}
                  onPress={() => toggleSavedRecording(reciter, item.id)}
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
                      : void downloadSurah(reciter, item.id)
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
          bottomInset={insets.bottom}
          onTogglePlayPause={togglePlayPause}
          onStop={stopAudio}
        />
      ) : null}
    </SafeAreaView>
  );
}
