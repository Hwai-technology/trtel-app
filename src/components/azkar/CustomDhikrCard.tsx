import { View, Text, StyleSheet, Pressable } from "react-native";

import { THEME } from "../../constants/theme";
import { toArabicDigits } from "../../utils/arabic";
import AppCardMenu from "../ui/AppCardMenu";

const BROWN = "#8A5A24";

const TONES = {
  gray: { bg: "#EEEBE0", color: THEME.colors.textSecondary },
  green: { bg: "#E3F1EC", color: THEME.colors.primary },
  gold: { bg: "#F5E6C4", color: BROWN },
};

// ١ ← رمادي، من ٢ لـ ٩٩ ← أخضر، ١٠٠ وأكثر ← ذهبي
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
  onPress ,
  onDelete,
}: CustomDhikrCardProps) {
  const tone = repeatTone(repeat);

  return (

    // <View style={styles.card}>
        <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.topRow}>
        <View style={styles.chips}>
          <View style={[styles.chip, { backgroundColor: tone.bg }]}>
            <Text style={[styles.chipText, { color: tone.color }]}>
              {`التكرار: ${toArabicDigits(repeat)}×`}
            </Text>
          </View>

          {isNew && (
            <View style={[styles.chip, { backgroundColor: TONES.gray.bg }]}>
              <Text style={[styles.chipText, { color: TONES.gray.color }]}>
                أضيف حديثاً
              </Text>
            </View>
          )}
        </View>

        <AppCardMenu
          open={menuOpen}
          onToggle={onToggleMenu}
          items={[
            { label: "تعديل الذكر", onPress: onEdit },
            { label: "حذف الذكر", onPress: onDelete, danger: true },
          ]}
        />
      </View>

      <Text style={styles.text}>{`«${text}»`}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  chips: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
  },
  text: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 20,
    lineHeight: 38,
    color: THEME.colors.text,
    textAlign: "right",
  },
});