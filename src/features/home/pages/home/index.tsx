import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookMarked,
  BookOpen,
  Heart,
  HelpCircle,
  Moon,
  MoonStar,
  NotebookPen,
  RefreshCw,
  Sparkles,
  Sprout,
  Sun,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { getSurahLocalizedName, SURAHS } from "@/constants/surahs";
import { useAdhkarData } from "@/hooks/useAdhkarData";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSavedVerses } from "@/context/SavedVersesContext";
import { useNotes } from "@/context/NotesContext";
import { useAzkarProgress } from "@/context/AzkarProgressContext";
import { usePrayerTimes } from "@/context/PrayerTimesContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import {
  fetchDailyAyah,
  getInitialFallbackAyah,
  type DailyAyah,
} from "@/services/dailyAyahApi";

import {
  getContinueReadingSummary,
  getGreetingInfo,
  GOLD,
  HERO_BG,
  QUICK_LINKS,
  TAB_BAR_HEIGHT,
} from "./helpers";
import { styles } from "./styles";

export default function HomePage() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const {
    t,
    locale,
    formatDigits,
    isRTL,
    rowDirection,
    alignStart,
    textAlign,
    writingDirection,
  } = useTranslation();
  const ForwardArrow = isRTL ? ArrowLeft : ArrowRight;
  const [dailyAyah, setDailyAyah] = useState<DailyAyah>(() =>
    getInitialFallbackAyah(false),
  );
  const [refreshingAyah, setRefreshingAyah] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchDailyAyah(false).then((ayah) => {
      if (active) setDailyAyah(ayah);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleShuffleAyah = async () => {
    if (refreshingAyah) return;
    setRefreshingAyah(true);
    const next = await fetchDailyAyah(true);
    setDailyAyah(next);
    setRefreshingAyah(false);
  };

  const dailySurah = SURAHS.find((s) => s.id === dailyAyah.surahNumber);
  const dailySurahName = dailySurah
    ? getSurahLocalizedName(dailySurah, locale)
    : t("quran.surahPrefix", { name: String(dailyAyah.surahNumber) });
  const { bookmarks, readingBookmark } = useBookmarks();
  const { savedVerses } = useSavedVerses();
  const { notes } = useNotes();
  const { lastCategoryId, getStats } = useAzkarProgress();
  const {
    nextPrayer,
    location: prayerLocation,
    prefs: prayerPrefs,
    ramadanStatus,
  } = usePrayerTimes();

  const { isMorning, greetingKey } = getGreetingInfo();
  const GreetingIcon = isMorning ? Sun : Moon;
  const reading = getContinueReadingSummary(
    readingBookmark ?? bookmarks[0],
    t,
    formatDigits,
  );

  const { categories: adhkarCategories } = useAdhkarData();
  const activeAzkarCategory =
    adhkarCategories.find((c) => c.id === lastCategoryId) ??
    adhkarCategories.find((c) => c.id === (isMorning ? "morning" : "evening")) ??
    adhkarCategories[0];
  const azkarStats = getStats(activeAzkarCategory);
  const nextPrayerName = nextPrayer
    ? t(`prayer.${nextPrayer.id.toLowerCase()}` as TranslationKey)
    : "";

  const go = (path: string) => router.push(path as Href);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + THEME.spacing.xxl },
        ]}
      >
        <View style={[styles.header, { flexDirection: rowDirection }]}>
          <View style={styles.greetingBlock}>
            <View style={[styles.greetingRow, { flexDirection: rowDirection }]}>
              <GreetingIcon size={16} color={GOLD} />
              <Text style={[styles.greetingLabel, { textAlign, writingDirection }]}>
                {t(greetingKey)}
              </Text>
            </View>
            <Text style={[styles.welcomeTitle, { textAlign, writingDirection }]}>
              {t("home.welcomeTitle")}
            </Text>
          </View>

          <View style={styles.logoBadge}>
            <Image
              source={require("../../../../assets/images/trtel_logo (1).png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </View>

        <Pressable
          style={styles.verseCard}
          onPress={() => go(`/quran/${dailyAyah.page}`)}
        >
          <View style={[styles.verseTopRow, { flexDirection: rowDirection }]}>
            <View style={[styles.verseBadge, { flexDirection: rowDirection }]}>
              <Sparkles size={14} color={GOLD} />
              <Text style={styles.verseBadgeText} numberOfLines={1}>
                {t("home.verseOfDay")}
              </Text>
            </View>
            <Pressable
              style={[styles.verseRefreshBtn, { flexDirection: rowDirection }]}
              onPress={() => void handleShuffleAyah()}
              disabled={refreshingAyah}
              hitSlop={8}
            >
              <RefreshCw size={13} color="#7C5E2D" />
              <Text style={styles.verseRefreshText} numberOfLines={1}>
                {t("home.refreshAyah")}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.verseText}>{`«${dailyAyah.text}»`}</Text>
          <Text style={styles.verseSource}>
            {t("home.ayahSource", {
              surah: dailySurahName,
              ayah: formatDigits(dailyAyah.ayahNumber),
            })}
          </Text>
        </Pressable>

        <View style={styles.heroCard}>
          <View style={[styles.heroTopRow, { flexDirection: rowDirection }]}>
            <View style={[styles.heroBadge, { flexDirection: rowDirection }]}>
              <BookOpen size={13} color="#D8EFE7" />
              <Text style={styles.heroBadgeText} numberOfLines={1}>
                {t("home.continueRecitation")}
              </Text>
            </View>
            <Text style={styles.heroPageChip} numberOfLines={1}>
              {t("home.pageLabel", { page: formatDigits(reading.page) })}
            </Text>
          </View>

          <Text style={[styles.heroSurah, { textAlign, writingDirection }]}>
            {reading.surah}
          </Text>
          <Text style={[styles.heroDetails, { textAlign, writingDirection }]}>
            {reading.details}
          </Text>

          <Pressable
            style={[
              styles.heroButton,
              {
                alignSelf: alignStart,
                flexDirection: isRTL ? "row" : "row-reverse",
              },
            ]}
            onPress={() => go(`/quran/${reading.page}`)}
          >
            <ForwardArrow size={16} color={HERO_BG} />
            <Text style={styles.heroButtonText} numberOfLines={1}>
              {t("home.continueReading")}
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={[styles.prayerBanner, { flexDirection: rowDirection }]}
          onPress={() => go("/prayer-times")}
        >
          <View style={styles.prayerBannerRight}>
            <Text
              style={[styles.prayerBannerLabel, { textAlign, writingDirection }]}
            >
              {nextPrayer
                ? t("home.prayerBannerTitle", {
                    name: nextPrayerName,
                    time: nextPrayer.time12,
                  })
                : t("home.prayerBannerFallback")}
            </Text>
            <Text
              style={[styles.prayerBannerSub, { textAlign, writingDirection }]}
              numberOfLines={2}
            >
              {nextPrayer
                ? t("home.prayerBannerRemaining", {
                    countdown: nextPrayer.countdownText,
                    city: prayerLocation.city,
                  })
                : t("home.prayerBannerLocation", {
                    city: prayerLocation.city,
                  })}
            </Text>
          </View>
          <View
            style={[
              styles.prayerBannerAction,
              { flexDirection: isRTL ? "row" : "row-reverse" },
            ]}
          >
            <ForwardArrow size={15} color={THEME.colors.primary} />
            <Text style={styles.prayerBannerActionText} numberOfLines={1}>
              {t("home.prayerBannerAction")}
            </Text>
          </View>
        </Pressable>

        {prayerPrefs.ramadanMode && ramadanStatus ? (
          <Pressable
            style={[
              styles.prayerBanner,
              {
                flexDirection: rowDirection,
                backgroundColor: "#123D34",
                borderColor: THEME.colors.gold,
              },
            ]}
            onPress={() => go("/prayer-times")}
          >
            <View style={styles.prayerBannerRight}>
              <Text
                style={[
                  styles.prayerBannerLabel,
                  { color: THEME.colors.gold, textAlign, writingDirection },
                ]}
              >
                {`${t("prayer.ramadanTitle")} · ${
                  ramadanStatus.nextEvent === "iftar"
                    ? t("prayer.ramadanToIftar")
                    : t("prayer.ramadanToImsak")
                }`}
              </Text>
              <Text
                style={[
                  styles.prayerBannerSub,
                  { color: "#FFFFFF", textAlign, writingDirection },
                ]}
              >
                {`${ramadanStatus.countdownText} · ${t("prayer.ramadanImsak")}: ${ramadanStatus.imsakTime12} · ${t("prayer.ramadanIftar")}: ${ramadanStatus.iftarTime12}`}
              </Text>
            </View>
            <MoonStar size={20} color={THEME.colors.gold} />
          </Pressable>
        ) : null}

        <Pressable
          style={[styles.prayerBanner, { flexDirection: rowDirection }]}
          onPress={() => go("/daily-question")}
        >
          <View style={styles.prayerBannerRight}>
            <Text
              style={[styles.prayerBannerLabel, { textAlign, writingDirection }]}
            >
              {t("home.dailyQuestionTitle")}
            </Text>
            <Text
              style={[styles.prayerBannerSub, { textAlign, writingDirection }]}
              numberOfLines={2}
            >
              {t("home.dailyQuestionSubtitle")}
            </Text>
          </View>
          <View
            style={[
              styles.prayerBannerAction,
              { flexDirection: isRTL ? "row" : "row-reverse" },
            ]}
          >
            <HelpCircle size={15} color={THEME.colors.primary} />
            <Text style={styles.prayerBannerActionText} numberOfLines={1}>
              {t("home.dailyQuestionAction")}
            </Text>
          </View>
        </Pressable>

        <Pressable
          style={[styles.prayerBanner, { flexDirection: rowDirection, borderColor: "#D7C9A3" }]}
          onPress={() => go("/sunnah")}
        >
          <View style={styles.prayerBannerRight}>
            <Text
              style={[styles.prayerBannerLabel, { textAlign, writingDirection }]}
            >
              {t("home.sunnahBannerTitle")}
            </Text>
            <Text
              style={[styles.prayerBannerSub, { textAlign, writingDirection }]}
              numberOfLines={2}
            >
              {t("home.sunnahBannerSubtitle")}
            </Text>
          </View>
          <View
            style={[
              styles.prayerBannerAction,
              { backgroundColor: "#FBF1D9" },
            ]}
          >
            <BookMarked size={16} color="#8A5A24" />
          </View>
        </Pressable>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
            {t("home.mainSections")}
          </Text>
          <View style={[styles.quickGrid, { flexDirection: rowDirection }]}>
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Pressable
                  key={item.id}
                  style={styles.quickCard}
                  onPress={() => go(item.href)}
                >
                  <View
                    style={[
                      styles.quickIconBox,
                      { backgroundColor: item.tint, alignSelf: alignStart },
                    ]}
                  >
                    <Icon size={20} color={item.color} />
                  </View>
                  <Text
                    style={[styles.quickTitle, { textAlign, writingDirection }]}
                  >
                    {t(item.titleKey)}
                  </Text>
                  <Text
                    style={[styles.quickSubtitle, { textAlign, writingDirection }]}
                    numberOfLines={2}
                  >
                    {t(item.subtitleKey)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable style={styles.azkarCard} onPress={() => go("/azkar")}>
          <View style={[styles.azkarHeader, { flexDirection: rowDirection }]}>
            <View style={[styles.azkarTitleGroup, { flexDirection: rowDirection }]}>
              <Sprout size={18} color={THEME.colors.primary} />
              <Text style={styles.azkarTitle}>
                {activeAzkarCategory.titleKey
                  ? t(activeAzkarCategory.titleKey)
                  : activeAzkarCategory.title}
              </Text>
            </View>
            <View style={styles.azkarPercentChip}>
              <Text style={styles.azkarPercentText}>
                {`${formatDigits(azkarStats.percent)}%`}
              </Text>
            </View>
          </View>

          <View style={[styles.progressTrack, { flexDirection: rowDirection }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(Math.max(azkarStats.percent, 0), 100)}%` },
              ]}
            />
          </View>

          <View style={[styles.azkarFooter, { flexDirection: rowDirection }]}>
            <Text style={styles.azkarMeta}>
              {azkarStats.remaining === 0
                ? t("home.azkarDoneToday")
                : t("home.azkarRemaining", {
                    remaining: formatDigits(azkarStats.remaining),
                    total: formatDigits(azkarStats.total),
                  })}
            </Text>
            <View
              style={[
                styles.azkarAction,
                { flexDirection: isRTL ? "row" : "row-reverse" },
              ]}
            >
              <ForwardArrow size={14} color={THEME.colors.primary} />
              <Text style={styles.azkarActionText}>{t("home.continueWird")}</Text>
            </View>
          </View>
        </Pressable>

        <View style={styles.section}>
          <View style={[styles.sectionHeaderRow, { flexDirection: rowDirection }]}>
            <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
              {t("home.myLibrary")}
            </Text>
            <Pressable
              style={[
                styles.sectionLink,
                { flexDirection: isRTL ? "row" : "row-reverse" },
              ]}
              onPress={() => go("/library")}
            >
              <ForwardArrow size={14} color={THEME.colors.primary} />
              <Text style={styles.sectionLinkText}>{t("home.viewAll")}</Text>
            </Pressable>
          </View>

          <View style={[styles.statsRow, { flexDirection: rowDirection }]}>
            <Pressable style={styles.statCard} onPress={() => go("/bookmarks")}>
              <View style={[styles.statIcon, { backgroundColor: "#FBF1D9" }]}>
                <Bookmark size={18} color="#8A6320" />
              </View>
              <Text style={styles.statValue}>
                {formatDigits(bookmarks.length)}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1}>
                {t("home.bookmarksLabel")}
              </Text>
            </Pressable>

            <Pressable style={styles.statCard} onPress={() => go("/saved")}>
              <View style={[styles.statIcon, { backgroundColor: "#DCF3EC" }]}>
                <Heart size={18} color={THEME.colors.primary} />
              </View>
              <Text style={styles.statValue}>
                {formatDigits(savedVerses.length)}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1}>
                {t("home.savedVersesLabel")}
              </Text>
            </Pressable>

            <Pressable style={styles.statCard} onPress={() => go("/notes")}>
              <View style={[styles.statIcon, { backgroundColor: "#F2ECE7" }]}>
                <NotebookPen size={18} color="#8B3A2E" />
              </View>
              <Text style={styles.statValue}>
                {formatDigits(notes.length)}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1}>
                {t("home.notesLabel")}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
