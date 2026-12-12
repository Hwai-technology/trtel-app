import { View, Text, Pressable } from "react-native";
import { ChevronLeft, ChevronRight, Repeat, Sparkles } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import AppCardMenu from "@/shared/ui/AppCardMenu";

import { styles } from "./styles";

const GOLD_TEXT = "#8A5A24";
const GOLD_ACCENT = "#C49746";

const TONES = {
  gray: { bg: "#F2EFE6", color: THEME.colors.textSecondary, accent: "#C6BFB0" },
  green: { bg: "#E4F2ED", color: THEME.colors.primary, accent: THEME.colors.primary },
  gold: { bg: "#F6E9CB", color: GOLD_TEXT, accent: GOLD_ACCENT },
};

// ١ ← رمادي دافئ، من ٢ لـ ٩٩ ← زمردي، ١٠٠ وأكثر ← ذهبي
function repeatTone(repeat: number) {
  if (repeat >= 100) return TONES.gold;
  if (repeat > 1) return TONES.green;
  return TONES.gray;
}

type CustomDhikrCardProps = {
  text: string;
  repeat: number;
  isNew: boolean;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onPress?: () => void;
};

export default function CustomDhikrCard({
  text,
  repeat,
  isNew,
  menuOpen,
  onToggleMenu,
  onEdit,
  onPress,
  onDelete,
}: CustomDhikrCardProps) {
  const { t, formatDigits, rowDirection, textAlign, isRTL } = useTranslation();
  const tone = repeatTone(repeat);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { borderStartColor: tone.accent },
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={[styles.topRow, { flexDirection: rowDirection }]}>
        <View style={[styles.chips, { flexDirection: rowDirection }]}>
          <View style={[styles.chip, { backgroundColor: tone.bg, flexDirection: rowDirection }]}>
            <Repeat size={12} color={tone.color} />
            <Text style={[styles.chipText, { color: tone.color }]}>
              {t("azkar.repeatLabel", { count: formatDigits(repeat) })}
            </Text>
          </View>

          {isNew && (
            <View style={[styles.chip, styles.newChip]}>
              <Text style={styles.newChipText}>{t("azkar.recentlyAdded")}</Text>
            </View>
          )}
        </View>

        <AppCardMenu
          open={menuOpen}
          onToggle={onToggleMenu}
          items={[
            { label: t("azkar.editDhikr"), onPress: onEdit },
            { label: t("azkar.deleteDhikr"), onPress: onDelete, danger: true },
          ]}
        />
      </View>

      <Text style={[styles.text, { textAlign }]}>{`«${text}»`}</Text>

      <View style={[styles.cardFooter, { flexDirection: rowDirection }]}>
        <View style={[styles.tapHint, { flexDirection: rowDirection }]}>
          <Sparkles size={13} color={THEME.colors.primary} />
          <Text style={styles.tapHintText}>{t("azkar.tapToTasbeeh")}</Text>
        </View>
        {isRTL ? (
          <ChevronLeft size={16} color={THEME.colors.primary} />
        ) : (
          <ChevronRight size={16} color={THEME.colors.primary} />
        )}
      </View>
    </Pressable>
  );
}
