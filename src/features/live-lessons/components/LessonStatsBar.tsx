import { Text, View } from "react-native";
import type { LessonStatsDto } from "@/features/live-lessons/contracts";

import { useTranslation } from "@/context/SettingsContext";
import { controlStyles as styles } from "./controls.styles";

interface LessonStatsBarProps {
  stats: LessonStatsDto;
}

export default function LessonStatsBar({ stats }: LessonStatsBarProps) {
  const { t, formatDigits, rowDirection } = useTranslation();

  return (
    <View style={[styles.statsRow, { flexDirection: rowDirection }]}>
      <View style={styles.statBox}>
        <Text style={styles.statValue}>{formatDigits(stats.registeredCount)}</Text>
        <Text style={styles.statLabel}>{t("lesson.statsRegistered")}</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statValue}>{formatDigits(stats.waitingCount)}</Text>
        <Text style={styles.statLabel}>{t("lesson.statsWaiting")}</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statValue}>{formatDigits(stats.completedCount)}</Text>
        <Text style={styles.statLabel}>{t("lesson.statsCompleted")}</Text>
      </View>
    </View>
  );
}
