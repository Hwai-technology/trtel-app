import { View, Text, StyleSheet, Pressable } from "react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import AppCardMenu from "../../ui/AppCardMenu";

import { styles } from "./styles";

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
  const { t, formatDigits } = useTranslation();
  const tone = repeatTone(repeat);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.topRow}>
        <View style={styles.chips}>
          <View style={[styles.chip, { backgroundColor: tone.bg }]}>
            <Text style={[styles.chipText, { color: tone.color }]}>
              {t("azkar.repeatLabel", { count: formatDigits(repeat) })}
            </Text>
          </View>

          {isNew && (
            <View style={[styles.chip, { backgroundColor: TONES.gray.bg }]}>
              <Text style={[styles.chipText, { color: TONES.gray.color }]}>
                {t("azkar.recentlyAdded")}
              </Text>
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

      <Text style={styles.text}>{`«${text}»`}</Text>
    </Pressable>
  );
}
