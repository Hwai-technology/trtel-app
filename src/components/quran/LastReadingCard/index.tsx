import { View, Text, Pressable } from "react-native";
import { History, Play, ArrowLeft } from "lucide-react-native";

import { useTranslation } from "../../../context/SettingsContext";

import { styles } from "./styles";

const HERO_BG = "#0B5A4A";

type LastReadingCardProps = {
  surahName: string;
  details: string;
  progress: number;
  timeAgo: string;
  onContinue: () => void;
  onPlay: () => void;
};

export default function LastReadingCard({
  surahName,
  details,
  progress,
  timeAgo,
  onContinue,
  onPlay,
}: LastReadingCardProps) {
  const { t, formatDigits } = useTranslation();
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.badge}>
          <History size={12} color="#D5EDE6" />
          <Text style={styles.badgeText}>{t("quran.lastRecitationBadge")}</Text>
        </View>
        <Text style={styles.time}>{timeAgo}</Text>
      </View>

      <View style={[styles.row, styles.titleRow]}>
        <Text style={styles.title}>{surahName}</Text>
        <Text style={styles.percent}>{formatDigits(progress)}%</Text>
      </View>

      <Text style={styles.details}>{details}</Text>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.min(Math.max(progress, 0), 100)}%` },
          ]}
        />
      </View>

      <View style={styles.row}>
        <Pressable style={styles.continueButton} onPress={onContinue}>
          <ArrowLeft size={16} color={HERO_BG} />
          <Text style={styles.continueText}>{t("quran.continueReading")}</Text>
        </Pressable>

        <Pressable style={styles.playButton} onPress={onPlay}>
          <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
}
