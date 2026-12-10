import { View, Text, StyleSheet } from "react-native";
import { Zap } from "lucide-react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

const TINT = "#E6F3EE";
const BORDER = "#CFE6DC";

type CategoryProgressCardProps = {
  title: string;
  completedLabel: string;
  percentLabel: string;
  percent: number;
  remainingLabel: string;
  durationLabel?: string;
};

export default function CategoryProgressCard({
  title,
  completedLabel,
  percentLabel,
  percent,
  remainingLabel,
  durationLabel,
}: CategoryProgressCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBox}>
            <Zap size={16} color={THEME.colors.primary} />
          </View>
          <Text style={styles.title}>{title}</Text>
        </View>

        <View style={styles.numbers}>
          <Text style={styles.completed}>{completedLabel}</Text>
          <Text style={styles.percentText}>{percentLabel}</Text>
        </View>
      </View>

      {/* التعبئة بتبدأ من اليمين */}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.remainingGroup}>
          <View style={styles.dot} />
          <Text style={styles.remaining}>{remainingLabel}</Text>
        </View>

        {durationLabel ? <Text style={styles.duration}>{durationLabel}</Text> : null}
      </View>
    </View>
  );
}
