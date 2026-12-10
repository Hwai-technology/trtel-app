import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Switch,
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
  BellRing,
  Compass,
  MapPin,
  MoonStar,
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
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { formatTime12 } from "@/services/prayerTimes";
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
  const { t, locale, rowDirection, alignStart, textAlign, writingDirection } =
    useTranslation();
  const {
    location,
    prayerData,
    nextPrayer,
    ramadanStatus,
    loading,
    error,
    prefs,
    isPlayingAdhan,
    playingMuezzinId,
    refreshLocationAndTimes,
    setCalculationMethod,
    setMuezzin,
    togglePrayerNotification,
    toggleRamadanMode,
    playAdhan,
    stopAdhan,
    triggerTestAdhanAlert,
  } = usePrayerTimes();

  const locationLabel = formatLocationLabel(location.city, location.country);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("prayer.screenTitle")}
        subtitle={prayerData?.hijriDate || t("prayer.byLocation")}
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
                  ? t("prayer.nextTomorrow", {
                      name: t(`prayer.${nextPrayer.id.toLowerCase()}` as TranslationKey),
                    })
                  : t("prayer.nextToday", {
                      name: t(`prayer.${nextPrayer.id.toLowerCase()}` as TranslationKey),
                    })}
              </Text>
              <Text style={styles.countdown}>{nextPrayer.countdownText}</Text>
              <Text style={styles.nextTimeText}>
                {t("prayer.adhanTime", { time: nextPrayer.time12 })}
              </Text>
            </View>
          ) : (
            <View style={styles.countdownBlock}>
              <ActivityIndicator color={THEME.colors.gold} />
              <Text style={styles.nextLabel}>{t("prayer.calculating")}</Text>
            </View>
          )}

          {prayerData ? (
            <View style={styles.dateRow}>
              <Text style={styles.dateText}>{prayerData.hijriDate}</Text>
              <Text style={styles.dateDot}>•</Text>
              <Text style={styles.dateText}>{prayerData.gregorianDate}</Text>
            </View>
          ) : null}

          <View style={{ flexDirection: rowDirection, gap: 10, width: "100%" }}>
            <Pressable
              style={[
                styles.adhanHeroBtn,
                { flex: 1 },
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
                numberOfLines={1}
              >
                {isPlayingAdhan ? t("prayer.stopAdhan") : t("prayer.listenAdhan")}
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.adhanHeroBtn,
                { backgroundColor: "rgba(255,255,255,0.16)", borderWidth: 1, borderColor: THEME.colors.gold },
              ]}
              onPress={triggerTestAdhanAlert}
            >
              <BellRing size={15} color={THEME.colors.gold} />
              <Text
                style={[styles.adhanHeroBtnText, { color: "#FFFFFF" }]}
                numberOfLines={1}
              >
                {t("prayer.testAlertBtn")}
              </Text>
            </Pressable>
          </View>
        </View>

        <View
          style={{
            backgroundColor: prefs.ramadanMode ? "#123D34" : "#FFFFFF",
            borderRadius: THEME.radius.md,
            borderWidth: 1,
            borderColor: prefs.ramadanMode ? THEME.colors.gold : THEME.colors.stroke,
            padding: 16,
            gap: 12,
            ...THEME.shadows.small,
          }}
        >
          <View
            style={{
              flexDirection: rowDirection,
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <View
              style={{
                flex: 1,
                flexDirection: rowDirection,
                alignItems: "center",
                gap: 10,
              }}
            >
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  backgroundColor: prefs.ramadanMode
                    ? "rgba(201,162,77,0.22)"
                    : "#FBF1D9",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MoonStar size={19} color={THEME.colors.gold} />
              </View>
              <View style={{ flex: 1, alignItems: alignStart }}>
                <Text
                  style={{
                    fontFamily: THEME.typography.fontFamily.bold,
                    fontSize: 15,
                    color: prefs.ramadanMode ? "#FFFFFF" : THEME.colors.text,
                    textAlign,
                    writingDirection,
                  }}
                >
                  {t("prayer.ramadanTitle")}
                </Text>
                <Text
                  style={{
                    fontFamily: THEME.typography.fontFamily.regular,
                    fontSize: 12,
                    color: prefs.ramadanMode
                      ? "#B6E2D5"
                      : THEME.colors.textSecondary,
                    textAlign,
                    writingDirection,
                  }}
                >
                  {t("prayer.ramadanSubtitle")}
                </Text>
              </View>
            </View>

            <Switch
              value={Boolean(prefs.ramadanMode)}
              onValueChange={toggleRamadanMode}
              trackColor={{ false: "#D9D6CC", true: THEME.colors.gold }}
            />
          </View>

          {prefs.ramadanMode && ramadanStatus ? (
            <View style={{ gap: 10 }}>
              <View
                style={{
                  backgroundColor: "rgba(255,255,255,0.1)",
                  borderRadius: THEME.radius.sm,
                  padding: 12,
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Text
                  style={{
                    fontFamily: THEME.typography.fontFamily.medium,
                    fontSize: 12,
                    color: THEME.colors.gold,
                  }}
                >
                  {ramadanStatus.nextEvent === "iftar"
                    ? t("prayer.ramadanToIftar")
                    : t("prayer.ramadanToImsak")}
                </Text>
                <Text
                  style={{
                    fontFamily: THEME.typography.fontFamily.bold,
                    fontSize: 26,
                    color: "#FFFFFF",
                  }}
                >
                  {ramadanStatus.countdownText}
                </Text>
              </View>

              <View style={{ flexDirection: rowDirection, gap: 8 }}>
                {[
                  { label: t("prayer.ramadanImsak"), val: ramadanStatus.imsakTime12 },
                  { label: t("prayer.ramadanSuhoorFajr"), val: ramadanStatus.fajrTime12 },
                  { label: t("prayer.ramadanIftar"), val: ramadanStatus.iftarTime12 },
                ].map((slot) => (
                  <View
                    key={slot.label}
                    style={{
                      flex: 1,
                      backgroundColor: "rgba(255,255,255,0.08)",
                      borderRadius: THEME.radius.sm,
                      paddingVertical: 8,
                      paddingHorizontal: 6,
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: THEME.typography.fontFamily.regular,
                        fontSize: 11,
                        color: "#B6E2D5",
                      }}
                      numberOfLines={1}
                    >
                      {slot.label}
                    </Text>
                    <Text
                      style={{
                        fontFamily: THEME.typography.fontFamily.bold,
                        fontSize: 12,
                        color: "#FFFFFF",
                      }}
                    >
                      {slot.val}
                    </Text>
                  </View>
                ))}
              </View>

              <View
                style={{
                  backgroundColor: "rgba(201,162,77,0.14)",
                  borderRadius: THEME.radius.sm,
                  padding: 10,
                  gap: 3,
                }}
              >
                <Text
                  style={{
                    fontFamily: THEME.typography.fontFamily.bold,
                    fontSize: 11,
                    color: THEME.colors.gold,
                    textAlign,
                    writingDirection,
                  }}
                >
                  {t("prayer.ramadanIftarDuaLabel")}
                </Text>
                <Text
                  style={{
                    fontFamily: THEME.typography.fontFamily.quran,
                    fontSize: 14,
                    lineHeight: 26,
                    color: "#FFFFFF",
                    textAlign: "center",
                  }}
                >
                  {t("prayer.ramadanIftarDua")}
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={[styles.sectionHeader, { flexDirection: rowDirection }]}>
            <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
              {t("prayer.todayTimings")}
            </Text>
            <Text style={styles.sectionHint}>{t("prayer.bellHint")}</Text>
          </View>

          <View style={styles.listCard}>
            {PRAYERS_ORDER.map((prayer, idx) => {
              const Icon = PRAYER_ICON[prayer.id];
              const isNext =
                nextPrayer?.id === prayer.id && !nextPrayer.isTomorrow;
              const rawTime = prayerData?.timings[prayer.id];
              const formattedTime = rawTime ? formatTime12(rawTime, locale) : "--:--";
              const notifId = prayer.id as NotifiablePrayerId;
              const isNotifOn = prayer.notifiable
                ? prefs.notifications[notifId]
                : false;

              return (
                <View
                  key={prayer.id}
                  style={[
                    styles.prayerRow,
                    { flexDirection: rowDirection },
                    idx > 0 && styles.prayerRowBorder,
                    isNext && styles.prayerRowActive,
                  ]}
                >
                  <View style={[styles.prayerRight, { flexDirection: rowDirection }]}>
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
                    <View style={[styles.prayerNameGroup, { alignItems: alignStart }]}>
                      <Text
                        style={[
                          styles.prayerName,
                          { textAlign, writingDirection },
                          isNext && styles.prayerNameActive,
                        ]}
                      >
                        {t(prayer.labelKey)}
                      </Text>
                      {isNext ? (
                        <Text style={styles.nextBadge}>
                          {t("prayer.nextBadge")}
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  <View style={[styles.prayerLeft, { flexDirection: rowDirection }]}>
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
          <Text style={styles.sectionTitle}>{t("prayer.calcMethodTitle")}</Text>
          <AppDropdown
            value={prefs.method}
            options={CALCULATION_METHODS.map((m) => ({
              label: t(m.labelKey),
              value: m.value,
            }))}
            placeholder={t("prayer.calcMethodPlaceholder")}
            onSelect={setCalculationMethod}
            icon={<Compass size={18} color={THEME.colors.primary} />}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
