import { Pressable, Text, View } from "react-native";
import { BellRing, Clock, MoonStar, VolumeX, X } from "lucide-react-native";

import AppButton from "@/components/ui/AppButton";
import { THEME } from "@/constants/theme";
import { usePrayerTimes } from "@/context/PrayerTimesContext";
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

import { styles } from "./styles";

export default function PrayerAlertModal() {
  const { t, rowDirection, textAlign, writingDirection } = useTranslation();
  const {
    activePrayerAlert,
    approachingPrayer,
    isPlayingAdhan,
    prefs,
    dismissPrayerAlert,
    dismissApproaching,
  } = usePrayerTimes();

  if (activePrayerAlert) {
    const prayerName = t(
      `prayer.${activePrayerAlert.prayerId.toLowerCase()}` as TranslationKey,
    );
    const isRamadanIftar =
      Boolean(prefs.ramadanMode) && activePrayerAlert.prayerId === "Maghrib";

    return (
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.iconWrap}>
            {isRamadanIftar ? (
              <MoonStar size={30} color={THEME.colors.primary} />
            ) : (
              <BellRing size={30} color={THEME.colors.primary} />
            )}
          </View>

          <Text style={styles.title}>
            {isRamadanIftar
              ? t("prayer.ramadanIftarNotifTitle")
              : t("prayer.alertArrivedTitle", { name: prayerName })}
          </Text>

          <View style={styles.timeChip}>
            <Text style={styles.timeText}>{activePrayerAlert.time12}</Text>
          </View>

          <Text style={styles.subtitle}>{t("prayer.alertArrivedSub")}</Text>

          {isRamadanIftar ? (
            <View style={styles.duaBox}>
              <Text style={styles.duaText}>{t("prayer.ramadanIftarDua")}</Text>
            </View>
          ) : null}

          <View style={styles.buttonWrap}>
            <AppButton
              title={
                isPlayingAdhan
                  ? t("prayer.alertStopAndClose")
                  : t("prayer.alertDismiss")
              }
              onPress={dismissPrayerAlert}
              icon={
                isPlayingAdhan ? <VolumeX size={16} color="#FFFFFF" /> : undefined
              }
            />
          </View>
        </View>
      </View>
    );
  }

  if (approachingPrayer) {
    const prayerName = t(
      `prayer.${approachingPrayer.id.toLowerCase()}` as TranslationKey,
    );

    return (
      <View
        style={[styles.approachingBanner, { flexDirection: rowDirection }]}
      >
        <View style={[styles.approachingLeft, { flexDirection: rowDirection }]}>
          <Clock size={16} color={THEME.colors.gold} />
          <Text
            style={[styles.approachingText, { textAlign, writingDirection }]}
            numberOfLines={1}
          >
            {t("prayer.approachingBanner", {
              name: prayerName,
              countdown: approachingPrayer.countdownText,
            })}
          </Text>
        </View>

        <Pressable onPress={dismissApproaching} hitSlop={8}>
          <X size={16} color="#D8EFE7" />
        </Pressable>
      </View>
    );
  }

  return null;
}
