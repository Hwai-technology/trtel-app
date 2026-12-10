import { View, Text, StyleSheet } from "react-native";
import { Repeat, Check, BookOpen } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import StatChip from "../StatChip";

import { styles } from "./styles";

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
  const { t, formatDigits } = useTranslation();
  return (
    <View style={styles.card}>
      <View style={styles.chipsRow}>
        {repeat !== undefined ? (
          <StatChip
            tone="green"
            label={t("azkar.sunnahRepeat", { count: formatDigits(repeat) })}
            renderIcon={(color) => <Repeat size={14} color={color} />}
          />
        ) : (
          <View />
        )}

        {isRead ? (
          <StatChip
            tone="green"
            label={t("azkar.read")}
            renderIcon={(color) => <Check size={14} color={color} />}
          />
        ) : (
          <StatChip
            tone="gray"
            label={t("azkar.unread")}
            renderIcon={(color) => (
              <View style={[styles.dot, { backgroundColor: color }]} />
            )}
          />
        )}
      </View>

      <Text style={styles.text}>{`«${text}»`}</Text>

      <View style={styles.divider} />

      <View style={styles.sourceRow}>
        <BookOpen size={14} color={THEME.colors.textSecondary} />
        <Text style={styles.sourceLabel}>
          {t("azkar.sourcePrefix")}
          <Text style={styles.sourceValue}>{source}</Text>
        </Text>
      </View>

      {context ? <Text style={styles.context}>{context}</Text> : null}
    </View>
  );
}
