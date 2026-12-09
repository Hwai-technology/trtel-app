import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  Bell,
  BellOff,
  Compass,
  MapPin,
  RefreshCw,
  Square,
  Volume2,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  CALCULATION_METHODS,
  PRAYERS_ORDER,
  type NotifiablePrayerId,
} from "@/constants/adhan";
import { usePrayerTimes } from "@/context/PrayerTimesContext";
import { formatTime12Arabic } from "@/services/prayerTimes";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/components/ui/AppBar";
import AppDropdown from "@/components/ui/AppDropdown";

import { formatLocationLabel, HERO_BG, PRAYER_ICON } from "./helpers";
import MuezzinSection from "./MuezzinSection";
import { styles } from "./styles";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function PrayerTimesPage() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const {
    location,
    prayerData,
    nextPrayer,
    loading,
    error,
    prefs,
    isPlayingAdhan,
    playingMuezzinId,
    refreshLocationAndTimes,
    setCalculationMethod,
    setMuezzin,
    togglePrayerNotification,
    playAdhan,
    stopAdhan,
  } = usePrayerTimes();

  const locationLabel = formatLocationLabel(location.city, location.country);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="أوقات الصلاة والأذان"
        subtitle={prayerData?.hijriDate || "حسب موقعك الجغرافي"}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + THEME.spacing.xxxl },
        ]}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.locationChip}>
              <MapPin size={14} color={THEME.colors.gold} />
              <Text style={styles.locationText} numberOfLines={1}>
                {locationLabel}
              </Text>
            </View>

            <Pressable
              style={styles.refreshBtn}
              onPress={() => void refreshLocationAndTimes()}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <RefreshCw size={15} color="#FFFFFF" />
              )}
            </Pressable>
          </View>

          {nextPrayer ? (
            <View style={styles.countdownBlock}>
              <Text style={styles.nextLabel}>
                {nextPrayer.isTomorrow
                  ? `الصلاة القادمة غداً · ${nextPrayer.arabicName}`
                  : `الصلاة القادمة · ${nextPrayer.arabicName}`}
              </Text>
              <Text style={styles.countdown}>{nextPrayer.countdownText}</Text>
              <Text style={styles.nextTimeText}>
                {`موعد الأذان: ${nextPrayer.time12}`}
              </Text>
            </View>
          ) : (
            <View style={styles.countdownBlock}>
              <ActivityIndicator color={THEME.colors.gold} />
              <Text style={styles.nextLabel}>جاري حساب أوقات الصلاة...</Text>
            </View>
          )}

          {prayerData ? (
            <View style={styles.dateRow}>
              <Text style={styles.dateText}>{prayerData.hijriDate}</Text>
              <Text style={styles.dateDot}>•</Text>
              <Text style={styles.dateText}>{prayerData.gregorianDate}</Text>
            </View>
          ) : null}

          <Pressable
            style={[
              styles.adhanHeroBtn,
              isPlayingAdhan && styles.adhanHeroBtnActive,
            ]}
            onPress={() =>
              isPlayingAdhan ? stopAdhan() : void playAdhan(prefs.muezzinId)
            }
          >
            {isPlayingAdhan ? (
              <Square size={15} color="#FFFFFF" fill="#FFFFFF" />
            ) : (
              <Volume2 size={16} color={HERO_BG} />
            )}
            <Text
              style={[
                styles.adhanHeroBtnText,
                isPlayingAdhan && styles.adhanHeroBtnTextActive,
              ]}
            >
              {isPlayingAdhan ? "إيقاف صوت الأذان" : "سماع الأذان الآن"}
            </Text>
          </Pressable>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>مواقيت الصلاة اليوم</Text>
            <Text style={styles.sectionHint}>
              اضغط على الجرس لتفعيل تنبيه الأذان بالخلفية
            </Text>
          </View>

          <View style={styles.listCard}>
            {PRAYERS_ORDER.map((prayer, idx) => {
              const Icon = PRAYER_ICON[prayer.id];
              const isNext =
                nextPrayer?.id === prayer.id && !nextPrayer.isTomorrow;
              const rawTime = prayerData?.timings[prayer.id];
              const formattedTime = rawTime ? formatTime12Arabic(rawTime) : "--:--";
              const notifId = prayer.id as NotifiablePrayerId;
              const isNotifOn = prayer.notifiable
                ? prefs.notifications[notifId]
                : false;

              return (
                <View
                  key={prayer.id}
                  style={[
                    styles.prayerRow,
                    idx > 0 && styles.prayerRowBorder,
                    isNext && styles.prayerRowActive,
                  ]}
                >
                  <View style={styles.prayerRight}>
                    <View
                      style={[
                        styles.prayerIconBox,
                        isNext && styles.prayerIconBoxActive,
                      ]}
                    >
                      <Icon
                        size={18}
                        color={isNext ? "#FFFFFF" : THEME.colors.primary}
                      />
                    </View>
                    <View style={styles.prayerNameGroup}>
                      <Text
                        style={[
                          styles.prayerName,
                          isNext && styles.prayerNameActive,
                        ]}
                      >
                        {prayer.arabicName}
                      </Text>
                      {isNext ? (
                        <Text style={styles.nextBadge}>القادمة</Text>
                      ) : null}
                    </View>
                  </View>

                  <View style={styles.prayerLeft}>
                    <Text
                      style={[
                        styles.prayerTime,
                        isNext && styles.prayerTimeActive,
                      ]}
                    >
                      {formattedTime}
                    </Text>

                    {prayer.notifiable ? (
                      <Pressable
                        style={[
                          styles.bellBtn,
                          isNotifOn && styles.bellBtnActive,
                        ]}
                        onPress={() => void togglePrayerNotification(notifId)}
                      >
                        {isNotifOn ? (
                          <Bell size={16} color={THEME.colors.primary} />
                        ) : (
                          <BellOff size={16} color={THEME.colors.textSecondary} />
                        )}
                      </Pressable>
                    ) : (
                      <View style={styles.bellPlaceholder} />
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <MuezzinSection
          selectedMuezzinId={prefs.muezzinId}
          isPlayingAdhan={isPlayingAdhan}
          playingMuezzinId={playingMuezzinId}
          onSelect={setMuezzin}
          onPlay={(id) => void playAdhan(id)}
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>طريقة حساب المواقيت</Text>
          <AppDropdown
            value={prefs.method}
            options={CALCULATION_METHODS}
            placeholder="اختر طريقة الحساب"
            onSelect={setCalculationMethod}
            icon={<Compass size={18} color={THEME.colors.primary} />}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
