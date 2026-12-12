import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { Pause, Play, Square, Users } from "lucide-react-native";

import type { ActiveTrack } from "@/context/QuranAudioContext";
import { useTranslation } from "@/context/SettingsContext";

import { styles } from "./styles";

type Props = {
  track: ActiveTrack;
  isPlaying: boolean;
  isBuffering?: boolean;
  bottomInset: number;
  bottomOffset?: number;
  onTogglePlayPause: () => void;
  onStop: () => void;
  onSwitchReciter?: () => void;
};

export default function MiniPlayer({
  track,
  isPlaying,
  isBuffering = false,
  bottomInset,
  bottomOffset = 0,
  onTogglePlayPause,
  onStop,
  onSwitchReciter,
}: Props) {
  const { t } = useTranslation();

  const subtitleParts = [track.reciterName];
  if (track.riwayah) subtitleParts.push(track.riwayah);
  if (track.isOffline) subtitleParts.push(t("common.offline"));
  if (isBuffering) subtitleParts.push(t("reciters.buffering"));

  return (
    <View
      style={[
        styles.miniPlayer,
        {
          bottom: bottomOffset,
          paddingBottom: bottomOffset > 0 ? 12 : Math.max(bottomInset, 12),
        },
      ]}
    >
      <View style={styles.miniPlayerInner}>
        {track.reciterImageUrl ? (
          <Image
            source={{ uri: track.reciterImageUrl }}
            style={{ width: 38, height: 38, borderRadius: 19 }}
            resizeMode="cover"
          />
        ) : null}
        <View style={styles.miniTexts}>
          <Text style={styles.miniTitle} numberOfLines={1}>
            {track.surahName}
          </Text>
          <Text style={styles.miniSub} numberOfLines={1}>
            {subtitleParts.join(" · ")}
          </Text>
        </View>

        <View style={styles.miniButtons}>
          {onSwitchReciter ? (
            <Pressable
              style={styles.miniBtn}
              onPress={onSwitchReciter}
              accessibilityLabel={t("reciters.switchReciter")}
            >
              <Users size={15} color="#FFFFFF" />
            </Pressable>
          ) : null}

          <Pressable style={styles.miniBtn} onPress={onTogglePlayPause}>
            {isBuffering ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : isPlaying ? (
              <Pause size={16} color="#FFFFFF" fill="#FFFFFF" />
            ) : (
              <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
            )}
          </Pressable>

          <Pressable style={styles.miniStopBtn} onPress={onStop}>
            <Square size={14} color="#FFFFFF" fill="#FFFFFF" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
