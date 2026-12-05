import { View, Text, StyleSheet } from "react-native";
import { Repeat, Check, BookOpen } from "lucide-react-native";

import { THEME } from "../../constants/theme";
import { toArabicDigits } from "../../utils/arabic";
import StatChip from "./StatChip";

type DuaDetailCardProps = {
  text: string;
  source: string;
  isRead: boolean;
  repeat?: number;
  context?: string;
};

export default function DuaDetailCard({
  text,
  source,
  isRead,
  repeat,
  context,
}: DuaDetailCardProps) {
  return (
    <View style={styles.card}>
      {/* الشارتين: التكرار عاليمين، والحالة عاليسار */}
      <View style={styles.chipsRow}>
        {repeat !== undefined ? (
          <StatChip
            tone="green"
            label={`التكرار المأثور: ${toArabicDigits(repeat)}×`}
            renderIcon={(color) => <Repeat size={14} color={color} />}
          />
        ) : (
          <View />
        )}

        {isRead ? (
          <StatChip
            tone="green"
            label="مقروء"
            renderIcon={(color) => <Check size={14} color={color} />}
          />
        ) : (
          <StatChip
            tone="gray"
            label="غير مقروء"
            renderIcon={(color) => (
              <View style={[styles.dot, { backgroundColor: color }]} />
            )}
          />
        )}
      </View>

      {/* نص الدعاء */}
      <Text style={styles.text}>{`«${text}»`}</Text>

      <View style={styles.divider} />

      {/* المصدر */}
      <View style={styles.sourceRow}>
        <BookOpen size={14} color={THEME.colors.textSecondary} />
        <Text style={styles.sourceLabel}>
          {"المصدر: "}
          <Text style={styles.sourceValue}>{source}</Text>
        </Text>
      </View>

      {context ? <Text style={styles.context}>{context}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  chipsRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  text: {
    marginTop: 28,
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 28,
    lineHeight: 60,
    color: THEME.colors.text,
    textAlign: "center",
  },

  divider: {
    alignSelf: "center",
    width: 48,
    height: 1,
    marginTop: 28,
    marginBottom: 20,
    backgroundColor: "#D8D5CB",
  },

  sourceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  sourceLabel: {
    flexShrink: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  sourceValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.text,
  },
  context: {
    marginTop: 6,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
});