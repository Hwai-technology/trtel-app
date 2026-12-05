import { View, Text, StyleSheet } from "react-native";
import { Bookmark, ArrowLeft } from "lucide-react-native";

import { THEME } from "../../constants/theme";
import AppButton from "../ui/AppButton";

const BROWN = "#8A5A24";

type ContinueCardProps = {
  statusLabel: string;
  categoryTitle: string;
  positionLabel: string;
  percentLabel: string;
  remainingLabel: string;
  percent: number;
  onContinue: () => void;
};

export default function ContinueCard({
  statusLabel,
  categoryTitle,
  positionLabel,
  percentLabel,
  remainingLabel,
  percent,
  onContinue,
}: ContinueCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <View style={styles.dot} />
          <Text style={styles.heading}>تابع وردك</Text>
        </View>

        <View style={styles.statusChip}>
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
      </View>

      <Text style={styles.category}>{categoryTitle}</Text>

      <View style={styles.positionRow}>
        <Bookmark size={14} color={THEME.colors.textSecondary} />
        <Text style={styles.positionLabel}>
          موضع القراءة الحالي: <Text style={styles.positionValue}>{positionLabel}</Text>
        </Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.percentText}>{percentLabel}</Text>
        <Text style={styles.remainingText}>{remainingLabel}</Text>
      </View>

      {/* شريط التقدّم: التعبئة بتبدأ من اليمين */}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>

      <AppButton
        title="متابعة القراءة"
        size="medium"
        onPress={onContinue}
        icon={<ArrowLeft size={16} color="#FFFFFF" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.colors.primary,
  },
  heading: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    color: THEME.colors.text,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#F5E6C4",
  },
  statusText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: BROWN,
  },
  category: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.primary,
    textAlign: "right",
  },
  positionRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  positionLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  positionValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.text,
  },
  metaRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  percentText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  remainingText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: BROWN,
  },
  track: {
    flexDirection: "row-reverse",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "#ECE9DF",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: THEME.colors.primary,
  },
});