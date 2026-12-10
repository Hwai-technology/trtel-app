import { ActivityIndicator, Pressable, Text, View } from "react-native";
import {
  Bookmark,
  CheckCircle2,
  Download,
  Heart,
  Play,
  WifiOff,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { trackKey, useQuranAudio } from "@/context/QuranAudioContext";
import { useTranslation } from "@/context/SettingsContext";
import type { Reciter, ReciterMoshaf } from "@/services/recitersApi";

import { styles } from "./styles";

type Props = {
  surahId: number;
  reciter: Reciter;
  moshafs: ReciterMoshaf[];
  onSelect: (reciter: Reciter, moshaf: ReciterMoshaf) => void;
};

export default function ReciterPickerCard({
  surahId,
  reciter,
  moshafs,
  onSelect,
}: Props) {
  const { t, formatDigits } = useTranslation();
  const {
    downloadingKey,
    isFavoriteReciter,
    toggleFavoriteReciter,
    isDownloaded,
    downloadSurah,
    deleteDownload,
    isSavedRecording,
    toggleSavedRecording,
  } = useQuranAudio();

  const fav = isFavoriteReciter(reciter.id);
  const singleMoshaf = moshafs.length === 1;
  const primary = moshafs[0];
  const primaryKey = trackKey(reciter.id, surahId, primary.id);
  const primaryDownloaded = isDownloaded(reciter.id, surahId, primary.id);
  const primaryDownloading = downloadingKey === primaryKey;
  const primarySaved = isSavedRecording(reciter.id, surahId, primary.id);

  return (
    <View style={styles.reciterCard}>
      <Pressable
        style={styles.reciterHeader}
        onPress={() => onSelect(reciter, primary)}
      >
        <View style={styles.reciterRight}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{reciter.letter}</Text>
          </View>
          <View style={styles.reciterTexts}>
            <Text style={styles.reciterName} numberOfLines={1}>
              {reciter.name}
            </Text>
            <View style={styles.metaRow}>
              <Text style={styles.reciterMeta} numberOfLines={1}>
                {singleMoshaf
                  ? primary.name
                  : t("reciters.multiRecitationsHint", {
                      count: formatDigits(moshafs.length),
                    })}
              </Text>
              {singleMoshaf && primaryDownloaded ? (
                <View style={styles.offlineChip}>
                  <WifiOff size={9} color={THEME.colors.primary} />
                  <Text style={styles.offlineChipText}>
                    {t("common.offline")}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.reciterActions}>
          <Pressable
            style={styles.iconBtn}
            onPress={() => toggleFavoriteReciter(reciter.id)}
            hitSlop={4}
          >
            <Heart
              size={15}
              color={fav ? "#C0392B" : THEME.colors.textSecondary}
              fill={fav ? "#C0392B" : "none"}
            />
          </Pressable>

          {singleMoshaf ? (
            <>
              <Pressable
                style={[styles.iconBtn, primarySaved && styles.iconBtnSaved]}
                onPress={() => toggleSavedRecording(reciter, surahId, primary)}
                hitSlop={4}
              >
                <Bookmark
                  size={15}
                  color={primarySaved ? "#8A6320" : THEME.colors.textSecondary}
                  fill={primarySaved ? "#8A6320" : "none"}
                />
              </Pressable>

              <Pressable
                style={[
                  styles.iconBtn,
                  primaryDownloaded && styles.iconBtnDownloaded,
                ]}
                disabled={primaryDownloading}
                onPress={() =>
                  primaryDownloaded
                    ? deleteDownload(primaryKey)
                    : void downloadSurah(reciter, surahId, primary)
                }
                hitSlop={4}
              >
                {primaryDownloading ? (
                  <ActivityIndicator
                    size="small"
                    color={THEME.colors.primary}
                  />
                ) : primaryDownloaded ? (
                  <CheckCircle2 size={15} color={THEME.colors.primary} />
                ) : (
                  <Download size={15} color={THEME.colors.primary} />
                )}
              </Pressable>

              <View style={styles.playPill}>
                <Play
                  size={13}
                  color={THEME.colors.primary}
                  fill={THEME.colors.primary}
                />
              </View>
            </>
          ) : null}
        </View>
      </Pressable>

      {!singleMoshaf ? (
        <View style={styles.moshafPillsWrap}>
          {moshafs.map((m) => {
            const mKey = trackKey(reciter.id, surahId, m.id);
            const mDownloaded = isDownloaded(reciter.id, surahId, m.id);
            const mDownloading = downloadingKey === mKey;
            const mSaved = isSavedRecording(reciter.id, surahId, m.id);

            return (
              <View key={m.id} style={styles.moshafRow}>
                <Pressable
                  style={styles.moshafPill}
                  onPress={() => onSelect(reciter, m)}
                >
                  <Play
                    size={11}
                    color={THEME.colors.primary}
                    fill={THEME.colors.primary}
                  />
                  <Text style={styles.moshafPillText} numberOfLines={1}>
                    {m.name}
                  </Text>
                  {mDownloaded ? (
                    <WifiOff size={10} color={THEME.colors.primary} />
                  ) : null}
                </Pressable>

                <Pressable
                  style={[styles.miniActionBtn, mSaved && styles.iconBtnSaved]}
                  onPress={() => toggleSavedRecording(reciter, surahId, m)}
                >
                  <Bookmark
                    size={13}
                    color={mSaved ? "#8A6320" : THEME.colors.textSecondary}
                    fill={mSaved ? "#8A6320" : "none"}
                  />
                </Pressable>

                <Pressable
                  style={[
                    styles.miniActionBtn,
                    mDownloaded && styles.iconBtnDownloaded,
                  ]}
                  disabled={mDownloading}
                  onPress={() =>
                    mDownloaded
                      ? deleteDownload(mKey)
                      : void downloadSurah(reciter, surahId, m)
                  }
                >
                  {mDownloading ? (
                    <ActivityIndicator
                      size="small"
                      color={THEME.colors.primary}
                    />
                  ) : mDownloaded ? (
                    <CheckCircle2 size={13} color={THEME.colors.primary} />
                  ) : (
                    <Download size={13} color={THEME.colors.primary} />
                  )}
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
