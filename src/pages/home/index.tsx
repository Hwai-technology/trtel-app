import { Image, Pressable, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Heart,
  Moon,
  NotebookPen,
  Sparkles,
  Sprout,
  Sun,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { AZKAR_CATEGORIES } from "@/constants/azkar";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSavedVerses } from "@/context/SavedVersesContext";
import { useNotes } from "@/context/NotesContext";
import { useAzkarProgress } from "@/context/AzkarProgressContext";
import { usePrayerTimes } from "@/context/PrayerTimesContext";
import { useResponsive } from "@/hooks/useResponsive";
import { toArabicDigits } from "@/utils/arabic";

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
  const { bookmarks } = useBookmarks();
  const { savedVerses } = useSavedVerses();
  const { notes } = useNotes();
  const { lastCategoryId, getStats } = useAzkarProgress();
  const { nextPrayer, location: prayerLocation } = usePrayerTimes();

  const { isMorning, greeting } = getGreetingInfo();
  const GreetingIcon = isMorning ? Sun : Moon;
  const reading = getContinueReadingSummary(bookmarks[0]);

  const activeAzkarCategory =
    AZKAR_CATEGORIES.find((c) => c.id === lastCategoryId) ??
    AZKAR_CATEGORIES.find((c) => c.id === (isMorning ? "morning" : "evening")) ??
    AZKAR_CATEGORIES[0];
  const azkarStats = getStats(activeAzkarCategory);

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
        <View style={styles.header}>
          <View style={styles.greetingBlock}>
            <View style={styles.greetingRow}>
              <GreetingIcon size={16} color={GOLD} />
              <Text style={styles.greetingLabel}>{greeting}</Text>
            </View>
            <Text style={styles.welcomeTitle}>رفيقك في رحلتك مع القرآن</Text>
          </View>

          <View style={styles.logoBadge}>
            <Image
              source={require("../../assets/images/trtel_logo (1).png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadge}>
              <BookOpen size={13} color="#D8EFE7" />
              <Text style={styles.heroBadgeText}>متابعة التلاوة</Text>
            </View>
            <Text style={styles.heroPageChip}>
              {`صفحة ${toArabicDigits(reading.page)}`}
            </Text>
          </View>

          <Text style={styles.heroSurah}>{reading.surah}</Text>
          <Text style={styles.heroDetails}>{reading.details}</Text>

          <Pressable
            style={styles.heroButton}
            onPress={() => go(`/quran/${reading.page}`)}
          >
            <ArrowLeft size={16} color={HERO_BG} />
            <Text style={styles.heroButtonText}>متابعة القراءة</Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.prayerBanner}
          onPress={() => go("/prayer-times")}
        >
          <View style={styles.prayerBannerRight}>
            <Text style={styles.prayerBannerLabel}>
              {nextPrayer
                ? `الصلاة القادمة · ${nextPrayer.arabicName} (${nextPrayer.time12})`
                : "أوقات الصلاة والأذان"}
            </Text>
            <Text style={styles.prayerBannerSub} numberOfLines={1}>
              {nextPrayer
                ? `متبقي ${nextPrayer.countdownText} · ${prayerLocation.city}`
                : `حسب موقعك الجغرافي · ${prayerLocation.city}`}
            </Text>
          </View>
          <View style={styles.prayerBannerAction}>
            <ArrowLeft size={15} color={THEME.colors.primary} />
            <Text style={styles.prayerBannerActionText}>المواقيت</Text>
          </View>
        </Pressable>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الأقسام الرئيسية</Text>
          <View style={styles.quickGrid}>
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Pressable
                  key={item.id}
                  style={styles.quickCard}
                  onPress={() => go(item.href)}
                >
                  <View
                    style={[styles.quickIconBox, { backgroundColor: item.tint }]}
                  >
                    <Icon size={20} color={item.color} />
                  </View>
                  <Text style={styles.quickTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.quickSubtitle} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable style={styles.azkarCard} onPress={() => go("/azkar")}>
          <View style={styles.azkarHeader}>
            <View style={styles.azkarTitleGroup}>
              <Sprout size={18} color={THEME.colors.primary} />
              <Text style={styles.azkarTitle}>{activeAzkarCategory.title}</Text>
            </View>
            <View style={styles.azkarPercentChip}>
              <Text style={styles.azkarPercentText}>
                {`${toArabicDigits(azkarStats.percent)}%`}
              </Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(Math.max(azkarStats.percent, 0), 100)}%` },
              ]}
            />
          </View>

          <View style={styles.azkarFooter}>
            <Text style={styles.azkarMeta}>
              {azkarStats.remaining === 0
                ? "أتممت ورد اليوم بحمد الله"
                : `متبقي ${toArabicDigits(azkarStats.remaining)} من ${toArabicDigits(azkarStats.total)} أذكار`}
            </Text>
            <View style={styles.azkarAction}>
              <ArrowLeft size={14} color={THEME.colors.primary} />
              <Text style={styles.azkarActionText}>متابعة الورد</Text>
            </View>
          </View>
        </Pressable>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>مكتبتي القرآنية</Text>
            <Pressable style={styles.sectionLink} onPress={() => go("/library")}>
              <ArrowLeft size={14} color={THEME.colors.primary} />
              <Text style={styles.sectionLinkText}>عرض الكل</Text>
            </Pressable>
          </View>

          <View style={styles.statsRow}>
            <Pressable style={styles.statCard} onPress={() => go("/bookmarks")}>
              <View style={[styles.statIcon, { backgroundColor: "#FBF1D9" }]}>
                <Bookmark size={18} color="#8A6320" />
              </View>
              <Text style={styles.statValue}>
                {toArabicDigits(bookmarks.length)}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1}>
                علامات مرجعية
              </Text>
            </Pressable>

            <Pressable style={styles.statCard} onPress={() => go("/saved")}>
              <View style={[styles.statIcon, { backgroundColor: "#DCF3EC" }]}>
                <Heart size={18} color={THEME.colors.primary} />
              </View>
              <Text style={styles.statValue}>
                {toArabicDigits(savedVerses.length)}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1}>
                آيات محفوظة
              </Text>
            </Pressable>

            <Pressable style={styles.statCard} onPress={() => go("/notes")}>
              <View style={[styles.statIcon, { backgroundColor: "#F2ECE7" }]}>
                <NotebookPen size={18} color="#8B3A2E" />
              </View>
              <Text style={styles.statValue}>
                {toArabicDigits(notes.length)}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1}>
                ملاحظات وتدبّر
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.verseCard}>
          <View style={styles.verseBadge}>
            <Sparkles size={14} color={GOLD} />
            <Text style={styles.verseBadgeText}>آية اليوم</Text>
          </View>
          <Text style={styles.verseText}>
            «وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا»
          </Text>
          <Text style={styles.verseSource}>سورة المزمل · آية ٤</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
