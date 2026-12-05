import { View, Text, Pressable, StyleSheet } from "react-native";
import { Check, ChevronLeft } from "lucide-react-native";

import { THEME } from "../../constants/theme";
import { toArabicDigits } from "../../utils/arabic";

export type ReadingCardState = "done" | "current" | "pending";

const BROWN = "#8A5A24";

const ACTION_LABELS: Record<ReadingCardState, string> = {
  done: "إعادة القراءة",
  current: "قراءة الذكر الآن",
  pending: "بدء القراءة",
};

type ReadingCardProps = {
  number: number;
  title: string; // "الذكر ٣" أو "الدعاء الأول"
  subtitle?: string; // سطر فرعي تحت العنوان
  text: string;
  repeat?: number; // شارة ×٣ (بس للأذكار)
  source: string;
  state: ReadingCardState;
  actionLabel?: string; // لو بدك نص زر ثابت لكل الحالات
  onPress: () => void;
};

export default function ReadingCard({
  number,
  title,
  subtitle,
  text,
  repeat,
  source,
  state,
  actionLabel,
  onPress,
}: ReadingCardProps) {
  const isDone = state === "done";
  const isCurrent = state === "current";
  const actionColor =
    state === "pending" ? THEME.colors.textSecondary : THEME.colors.primary;

  return (
    <Pressable
      style={[styles.card, isCurrent && styles.cardCurrent]}
      onPress={onPress}
    >
      {/* الهيدر */}
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View
            style={[
              styles.badge,
              isDone && styles.badgeDone,
              isCurrent && styles.badgeCurrent,
            ]}
          >
            {isDone ? (
              <Check size={14} color="#FFFFFF" />
            ) : (
              <Text
                style={[styles.badgeText, isCurrent && styles.badgeTextCurrent]}
              >
                {toArabicDigits(number)}
              </Text>
            )}
          </View>

          <Text style={styles.title}>{title}</Text>

          {isDone && (
            <View style={styles.statusChip}>
              <Check size={12} color={THEME.colors.primary} />
              <Text style={styles.statusText}>تمت القراءة</Text>
            </View>
          )}

          {isCurrent && (
            <View style={styles.statusChip}>
              <View style={styles.dot} />
              <Text style={styles.statusText}>الذكر الحالي</Text>
            </View>
          )}
        </View>

        {repeat !== undefined && (
          <View
            style={[styles.repeatChip, isCurrent && styles.repeatChipCurrent]}
          >
            <Text
              style={[styles.repeatText, isCurrent && styles.repeatTextCurrent]}
            >
              {`${toArabicDigits(repeat)}x`}
            </Text>
          </View>
        )}
      </View>

      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

      {/* النص */}
      <Text style={styles.text}>{`«${text}»`}</Text>

      {/* الفوتر */}
      <View style={styles.footer}>
        <Text style={styles.source}>{`المصدر: ${source}`}</Text>

        <View style={styles.action}>
          <ChevronLeft size={14} color={actionColor} />
          <Text style={[styles.actionText, { color: actionColor }]}>
            {actionLabel ?? ACTION_LABELS[state]}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "transparent",
    ...THEME.shadows.small,
  },
  cardCurrent: {
    borderColor: THEME.colors.primary,
  },

  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0EDE4",
  },
  badgeDone: {
    backgroundColor: THEME.colors.primary,
  },
  badgeCurrent: {
    backgroundColor: "#DDEFE8",
  },
  badgeText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  badgeTextCurrent: {
    color: THEME.colors.primary,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.text,
  },
  statusChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#E3F1EC",
  },
  statusText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 10,
    color: THEME.colors.primary,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: THEME.colors.primary,
  },
  repeatChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#EEEBE0",
  },
  repeatChipCurrent: {
    backgroundColor: "#F5E6C4",
  },
  repeatText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  repeatTextCurrent: {
    color: BROWN,
  },

  subtitle: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },

  text: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 17,
    lineHeight: 32,
    color: THEME.colors.text,
    textAlign: "right",
  },

  footer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EFECE3",
  },
  source: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
  },
});
