import { View, Text, Pressable, StyleSheet } from "react-native";
import { ChevronLeft, Star, Volume2, WifiOff } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { getSurahLocalizedName, type Surah } from "../../../constants/surahs";
import { useTranslation } from "../../../context/SettingsContext";

import { styles } from "./styles";

const GOLD = "#C9A24D";
const GREEN = "#0B7A66";

type SurahListItemProps = {
  surah: Surah;
  isFavorite?: boolean;
  hasOfflineAudio?: boolean;
  onPress: () => void;
  onPlayAudio: () => void;
  onToggleFavorite?: () => void;
};

export default function SurahListItem({
  surah,
  isFavorite = Boolean(surah.isFavorite),
  hasOfflineAudio = false,
  onPress,
  onPlayAudio,
  onToggleFavorite,
}: SurahListItemProps) {
  const { t, locale, formatDigits } = useTranslation();
  const displayName = getSurahLocalizedName(surah, locale);
  const isMakki = surah.type === "makki";
  const versesWord =
    surah.versesCount <= 10 ? t("quran.ayahsFew") : t("quran.ayahsMany");

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.numberBox}>
        <Text style={styles.number}>{formatDigits(surah.id)}</Text>
      </View>

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{displayName}</Text>

          {surah.isTodaysWird ? (
            <View style={[styles.badge, styles.greenBadge]}>
              <Text style={[styles.badgeText, styles.greenText]}>
                {t("quran.todaysWird")}
              </Text>
            </View>
          ) : null}

          {hasOfflineAudio ? (
            <View style={[styles.badge, styles.greenBadge, styles.offlineRow]}>
              <WifiOff size={10} color={GREEN} />
              <Text style={[styles.badgeText, styles.greenText]}>
                {t("quran.offlineReady")}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.metaRow}>
          <View
            style={[
              styles.badge,
              isMakki ? styles.makkiBadge : styles.greenBadge,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                isMakki ? styles.makkiText : styles.greenText,
              ]}
            >
              {isMakki ? t("quran.makki") : t("quran.madani")}
            </Text>
          </View>

          <View style={styles.dot} />
          <Text style={styles.meta}>
            {formatDigits(surah.versesCount)} {versesWord}
          </Text>

          <View style={styles.dot} />
          <Text style={styles.meta}>
            {t("quran.pageLabel", { page: formatDigits(surah.page) })}
          </Text>
        </View>
      </View>

      {onToggleFavorite ? (
        <Pressable onPress={onToggleFavorite} hitSlop={8}>
          <Star
            size={18}
            color={isFavorite ? GOLD : THEME.colors.textSecondary}
            fill={isFavorite ? GOLD : "none"}
          />
        </Pressable>
      ) : null}

      <Pressable onPress={onPlayAudio} hitSlop={8}>
        <Volume2 size={20} color={THEME.colors.textSecondary} />
      </Pressable>

      <ChevronLeft size={18} color={THEME.colors.textSecondary} />
    </Pressable>
  );
}
