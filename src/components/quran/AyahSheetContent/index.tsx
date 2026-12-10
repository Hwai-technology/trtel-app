import { View, Text, Pressable, StyleSheet } from "react-native";
import { X, Heart, Play } from "lucide-react-native";
import AyahPreview from "../AyahPreview";
import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import AppButton from "../../ui/AppButton";
import AppQuickActions, { type QuickActionId } from "../../ui/AppQuickActions";

import { styles } from "./styles";

// ألوان من التصميم (بدّليها بألوان الثيم إذا موجودة)
const BROWN = "#8A5A24";
const GOLD_TINT = "#F5DCA8";
const CREAM = "#FBF7EA";
const BUTTON_CREAM = "#F6F3EA";

type AyahSheetContentProps = {
  surahName: string;
  ayahNumber: number;
  ayahText: string;
  locationLabel: string;
  bookmarked: boolean;
  saved: boolean;
  onClose: () => void;
  onToggleFavorite: () => void;
  onAction: (id: QuickActionId) => void;
  onRepeatListen: () => void;
};

export default function AyahSheetContent({
  surahName,
  ayahNumber,
  ayahText,
  saved,
  locationLabel,
  bookmarked,
  onClose,
  onToggleFavorite,
  onAction,
  onRepeatListen,
}: AyahSheetContentProps) {
  const { t, formatDigits } = useTranslation();
  const number = formatDigits(ayahNumber);

  return (
    <View>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View style={styles.numberBadge}>
            <Text style={styles.numberText}>{number}</Text>
          </View>

          <View style={styles.titles}>
            <Text style={styles.title}>
              {`${t("quran.surahPrefix", { name: surahName })} · ${t("quran.ayahLabel", { number })}`}
            </Text>
            <Text style={styles.subtitle}>{locationLabel}</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable style={styles.roundButton} onPress={onClose}>
            <X size={18} color={THEME.colors.text} />
          </Pressable>

          <Pressable style={styles.roundButton} onPress={onToggleFavorite}>
            <Heart
              size={18}
              color={saved ? THEME.colors.primary : BROWN}
              fill={saved ? THEME.colors.primary : "none"}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <AyahPreview text={ayahText} />
      </View>

      {/* بطاقات الإجراءات */}
      <View style={styles.section}>
        <AppQuickActions onAction={onAction} bookmarked={bookmarked} />
      </View>

      {/* زر الاستماع */}
      <View style={styles.section}>
        <AppButton
          title={t("quran.repeatAudioTitle")}
          onPress={onRepeatListen}
          icon={<Play size={14} color="#FFFFFF" fill="#FFFFFF" />}
          iconPosition="right"
        />
      </View>
    </View>
  );
}
