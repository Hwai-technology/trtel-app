import { Pressable, Text, View } from "react-native";
import { Pause, Play, Square } from "lucide-react-native";

import type { ActiveTrack } from "@/context/QuranAudioContext";

import { styles } from "./styles";

type Props = {
  track: ActiveTrack;
  isPlaying: boolean;
  bottomInset: number;
  onTogglePlayPause: () => void;
  onStop: () => void;
};

export default function MiniPlayer({
  track,
  isPlaying,
  bottomInset,
  onTogglePlayPause,
  onStop,
}: Props) {
  return (
    <View
      style={[styles.miniPlayer, { paddingBottom: Math.max(bottomInset, 12) }]}
    >
      <View style={styles.miniPlayerInner}>
        <View style={styles.miniTexts}>
          <Text style={styles.miniTitle} numberOfLines={1}>
            {track.surahName}
          </Text>
          <Text style={styles.miniSub} numberOfLines={1}>
            {`${track.reciterName}${track.isOffline ? " · بدون إنترنت" : ""}`}
          </Text>
        </View>

        <View style={styles.miniButtons}>
          <Pressable style={styles.miniBtn} onPress={onTogglePlayPause}>
            {isPlaying ? (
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
