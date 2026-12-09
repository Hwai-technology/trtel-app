import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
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
  NotebookPen,
  Sparkles,
  Sprout,
  Sun,
  Moon,
  Users,
  CircleDot,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { AZKAR_CATEGORIES } from "@/constants/azkar";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSavedVerses } from "@/context/SavedVersesContext";
import { useNotes } from "@/context/NotesContext";
import { useAzkarProgress } from "@/context/AzkarProgressContext";
import { useResponsive } from "@/hooks/useResponsive";
import { toArabicDigits } from "@/utils/arabic";

const TAB_BAR_HEIGHT = 64;
const HERO_BG = "#0B5A4A";
const SOFT_TEXT = "#B6E2D5";
const GOLD = "#C9A24D";

const QUICK_LINKS = [
  {
    id: "quran",
    title: "القرآن الكريم",
    subtitle: "تلاوة وتدبّر",
    href: "/quran",
    icon: BookOpen,
    tint: "#E3F2ED",
    color: THEME.colors.primary,
  },
  {
    id: "azkar",
    title: "الأذكار اليومية",
    subtitle: "الصباح والمساء",
    href: "/azkar",
    icon: Sprout,
    tint: "#FAF0D7",
    color: "#8A6320",
  },
  {
    id: "tasbeeh",
    title: "المسبحة الإلكترونية",
    subtitle: "عدّاد التسبيح",
    href: "/azkar/tasbeeh",
    icon: CircleDot,
    tint: "#E6F4F1",
    color: "#0E7A66",
  },
  {
    id: "circles",
    title: "المقرأة والحلقات",
    subtitle: "حلقات التحفيظ",
    href: "/circles",
    icon: Users,
    tint: "#F2ECE1",
    color: "#7C5E2D",
  },
] as const;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { bookmarks } = useBookmarks();
  const { savedVerses } = useSavedVerses();
  const { notes } = useNotes();
  const { lastCategoryId, getStats } = useAzkarProgress();

  const hour = new Date().getHours();
  const isMorning = hour >= 4 && hour < 16;
  const greeting = isMorning ? "صباح الخير والبركة" : "مساء الخير والسكينة";
  const GreetingIcon = isMorning ? Sun : Moon;

  // Latest reading bookmark or default page 1 (Al-Fatiha)
  const latestBookmark = bookmarks[0];
  const continuePage = latestBookmark?.page ?? 1;
  const continueSurah = latestBookmark
    ? latestBookmark.surahName.startsWith("سورة")
      ? latestBookmark.surahName
      : `سورة ${latestBookmark.surahName}`
    : "سورة الفاتحة";
  const continueDetails = latestBookmark
    ? `آية ${toArabicDigits(latestBookmark.ayahNumber)} · صفحة ${toArabicDigits(latestBookmark.page)} · الجزء ${toArabicDigits(latestBookmark.juz)}`
    : "صفحة ١ · الجزء الأول";

  // Active daily azkar category stats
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
        {/* 1) Header */}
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

        {/* 2) Hero Continue Reading Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadge}>
              <BookOpen size={13} color="#D8EFE7" />
              <Text style={styles.heroBadgeText}>متابعة التلاوة</Text>
            </View>
            <Text style={styles.heroPageChip}>
              {`صفحة ${toArabicDigits(continuePage)}`}
            </Text>
          </View>

          <Text style={styles.heroSurah}>{continueSurah}</Text>
          <Text style={styles.heroDetails}>{continueDetails}</Text>

          <Pressable
            style={styles.heroButton}
            onPress={() => go(`/quran/${continuePage}`)}
          >
            <ArrowLeft size={16} color={HERO_BG} />
            <Text style={styles.heroButtonText}>متابعة القراءة</Text>
          </Pressable>
        </View>

        {/* 3) Quick Access Grid */}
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

        {/* 4) Daily Azkar Progress Card */}
        <Pressable
          style={styles.azkarCard}
          onPress={() => go("/azkar")}
        >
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

        {/* 5) Quran Library Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>مكتبتي القرآنية</Text>
            <Pressable
              style={styles.sectionLink}
              onPress={() => go("/library")}
            >
              <ArrowLeft size={14} color={THEME.colors.primary} />
              <Text style={styles.sectionLinkText}>عرض الكل</Text>
            </Pressable>
          </View>

          <View style={styles.statsRow}>
            <Pressable
              style={styles.statCard}
              onPress={() => go("/bookmarks")}
            >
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

        {/* 6) Verse of the Day */}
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

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingTop: THEME.spacing.lg,
    gap: THEME.spacing.xl,
  },

  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: THEME.spacing.md,
  },
  greetingBlock: {
    flex: 1,
    alignItems: "flex-end",
    gap: 4,
  },
  greetingRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  greetingLabel: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
  welcomeTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 20,
    color: THEME.colors.text,
    textAlign: "right",
  },
  logoBadge: {
    width: 54,
    height: 38,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.primary,
    borderTopLeftRadius: 22,
    borderBottomRightRadius: 22,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    padding: 5,
    ...THEME.shadows.small,
  },
  logoImage: {
    width: "100%",
    height: "100%",
  },

  heroCard: {
    backgroundColor: HERO_BG,
    borderRadius: THEME.radius.lg,
    padding: THEME.spacing.xl,
    gap: 8,
    ...THEME.shadows.medium,
  },
  heroTopRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: THEME.radius.xs,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  heroBadgeText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: "#E3F5EE",
  },
  heroPageChip: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.gold,
  },
  heroSurah: {
    marginTop: 6,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 24,
    color: "#FFFFFF",
    textAlign: "right",
  },
  heroDetails: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: SOFT_TEXT,
    textAlign: "right",
  },
  heroButton: {
    marginTop: 12,
    alignSelf: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    height: 40,
    borderRadius: THEME.radius.sm,
  },
  heroButtonText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: HERO_BG,
  },

  section: {
    gap: THEME.spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  sectionLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sectionLinkText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },

  quickGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: THEME.spacing.md,
  },
  quickCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    padding: THEME.spacing.lg,
    alignItems: "flex-end",
    gap: 6,
    ...THEME.shadows.small,
  },
  quickIconBox: {
    width: 40,
    height: 40,
    borderRadius: THEME.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  quickTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
  quickSubtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },

  azkarCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    padding: THEME.spacing.lg,
    gap: 12,
    ...THEME.shadows.small,
  },
  azkarHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  azkarTitleGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  azkarTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
  },
  azkarPercentChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: THEME.radius.full,
    backgroundColor: "#E5F1ED",
  },
  azkarPercentText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  progressTrack: {
    flexDirection: "row-reverse",
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ECE9DF",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: THEME.colors.primary,
  },
  azkarFooter: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  azkarMeta: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  azkarAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  azkarActionText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },

  statsRow: {
    flexDirection: "row-reverse",
    gap: THEME.spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 6,
    ...THEME.shadows.small,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: THEME.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.primary,
  },
  statLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },

  verseCard: {
    backgroundColor: "#FBF9F2",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.gold,
    padding: THEME.spacing.xl,
    alignItems: "center",
    gap: 10,
  },
  verseBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: THEME.radius.full,
    backgroundColor: "#F3EBD6",
  },
  verseBadgeText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: "#7C5E2D",
  },
  verseText: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 24,
    lineHeight: 44,
    color: THEME.colors.text,
    textAlign: "center",
  },
  verseSource: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
});
