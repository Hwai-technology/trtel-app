import { FlatList, Pressable, Text, View, type ViewStyle } from "react-native";
import { Download, Headphones, Pause, Play, Trash2, WifiOff } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  useQuranAudio,
  type DownloadedSurah,
  type SavedRecording,
} from "@/context/QuranAudioContext";

import { formatSizeMB } from "./helpers";
import { styles } from "./styles";

type ListProps = {
  contentContainer: ViewStyle;
  paddingBottom: number;
};

export function SavedRecordingsList({
  contentContainer,
  paddingBottom,
}: ListProps) {
  const {
    reciters,
    savedRecordings,
    currentTrack,
    isPlaying,
    isDownloaded,
    downloadSurah,
    toggleSavedRecording,
    playByKey,
  } = useQuranAudio();

  return (
    <FlatList<SavedRecording>
      data={savedRecordings}
      keyExtractor={(item) => item.key}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.listContent,
        contentContainer,
        { paddingBottom },
      ]}
      ListEmptyComponent={
        <View style={styles.emptyBox}>
          <Headphones size={28} color={THEME.colors.textSecondary} />
          <Text style={styles.emptyText}>
            لم تحفظ أي تسجيلات بعد. اختر قارئاً واضغط على أيقونة الحفظ بجانب
            السورة.
          </Text>
        </View>
      }
      renderItem={({ item }) => {
        const playing = currentTrack?.key === item.key && isPlaying;
        const downloaded = isDownloaded(item.reciterId, item.surahId);
        const reciterObj = reciters.find((r) => r.id === item.reciterId);

        return (
          <View style={styles.surahRow}>
            <Pressable
              style={styles.surahMain}
              onPress={() =>
                void playByKey(
                  item.reciterId,
                  item.reciterName,
                  item.surahId,
                  item.url,
                )
              }
            >
              <View
                style={[styles.playCircle, playing && styles.playCircleActive]}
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
                <Text style={styles.surahTitle}>{item.surahName}</Text>
                <Text style={styles.surahMeta} numberOfLines={1}>
                  {`${item.reciterName} · ${item.riwayah}`}
                </Text>
              </View>
            </Pressable>

            <View style={styles.surahActions}>
              {reciterObj && !downloaded ? (
                <Pressable
                  style={styles.iconAction}
                  onPress={() => void downloadSurah(reciterObj, item.surahId)}
                >
                  <Download size={16} color={THEME.colors.primary} />
                </Pressable>
              ) : null}
              {reciterObj ? (
                <Pressable
                  style={styles.iconAction}
                  onPress={() => toggleSavedRecording(reciterObj, item.surahId)}
                >
                  <Trash2 size={16} color="#C0392B" />
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      }}
    />
  );
}

export function DownloadsList({
  items,
  contentContainer,
  paddingBottom,
}: ListProps & { items: DownloadedSurah[] }) {
  const { currentTrack, isPlaying, playByKey, deleteDownload } = useQuranAudio();

  return (
    <FlatList<DownloadedSurah>
      data={items}
      keyExtractor={(item) => item.key}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.listContent,
        contentContainer,
        { paddingBottom },
      ]}
      ListEmptyComponent={
        <View style={styles.emptyBox}>
          <WifiOff size={28} color={THEME.colors.textSecondary} />
          <Text style={styles.emptyText}>
            لا توجد سور منزّلة بعد. افتح أي قارئ واضغط على زر التنزيل لتعمل
            السورة بدون إنترنت.
          </Text>
        </View>
      }
      renderItem={({ item }) => {
        const playing = currentTrack?.key === item.key && isPlaying;
        return (
          <View style={styles.surahRow}>
            <Pressable
              style={styles.surahMain}
              onPress={() =>
                void playByKey(
                  item.reciterId,
                  item.reciterName,
                  item.surahId,
                  item.localUri,
                )
              }
            >
              <View
                style={[styles.playCircle, playing && styles.playCircleActive]}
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
                <Text style={styles.surahTitle}>{item.surahName}</Text>
                <Text style={styles.surahMeta} numberOfLines={1}>
                  {`${item.reciterName} · ${formatSizeMB(item.sizeBytes)}`}
                </Text>
              </View>
            </Pressable>

            <Pressable
              style={styles.iconAction}
              onPress={() => deleteDownload(item.key)}
            >
              <Trash2 size={16} color="#C0392B" />
            </Pressable>
          </View>
        );
      }}
    />
  );
}
