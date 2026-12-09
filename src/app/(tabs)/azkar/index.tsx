import { View, Text, Image, Pressable, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useResponsive } from "@/hooks/useResponsive";
import { router, type Href } from "expo-router";
import {
  ArrowLeft,
  BookOpen,
  Landmark,
  ListPlus,
  PenLine,
  Sprout,
  Sparkles,
  Sun,
  SunMoon,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  AZKAR_CATEGORIES,
  DUA_COLLECTIONS,
  MOODS,
  getCategory,
} from "@/constants/azkar";
import { countLabel, toArabicDigits } from "@/utils/arabic";
import { chunk } from "@/utils/array";
import { useAzkarProgress } from "@/context/AzkarProgressContext";
import { useCustomAzkar } from "@/context/CustomAzkarContext";
import AppBar from "@/components/ui/AppBar";
import LibrarySectionCard from "@/components/ui/LibrarySectionCard";

import AzkarGroupCard from "@/components/azkar/AzkarGroupCard";
import { DayAzkarTile, WorshipTile } from "@/components/azkar/AzkarTiles";
import MoodCard from "@/components/azkar/MoodCard";
import DuaCollectionCard from "@/components/azkar/DuaCollectionCard";
import { CATEGORY_ICONS, COLLECTION_STYLES } from "@/components/azkar/icons";
import ContinueCard from "@/components/azkar/ContinueCard.";

const TAB_BAR_HEIGHT = 64;
const BROWN = "#8A5A24";

const DHIKR_FORMS = { one: "ذكر واحد", two: "ذكران", few: "أذكار", many: "ذكراً" };
const DUA_FORMS = { one: "دعاء واحد", two: "دعاءان", few: "أدعية", many: "دعاء" };

export default function AzkarHomeScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { lastCategoryId, getStats } = useAzkarProgress();
  const { customAzkar } = useCustomAzkar();

  const dailyCategories = AZKAR_CATEGORIES.filter((c) => c.group === "daily");
  const worshipCategories = AZKAR_CATEGORIES.filter((c) => c.group === "worship");
  const featuredCollections = DUA_COLLECTIONS.filter((c) => c.group === "featured");

  // القسم اللي بنكمّل فيه: آخر قسم قريتي منه، أو أول قسم يومي
  const activeCategory = getCategory(lastCategoryId ?? undefined) ?? dailyCategories[0];
  const stats = getStats(activeCategory);

  // أحدث ذكر خاص (المخزن بيضيف الجديد بالأول)
  const latestCustom = customAzkar[0];
  const customPreview = latestCustom
    ? latestCustom.text.length > 24
      ? `${latestCustom.text.slice(0, 24)}…`
      : latestCustom.text
    : "";

  const go = (path: string) => router.push(path as Href);

  const statusLabel =
    stats.total > 0 && stats.completed === stats.total
      ? "مكتمل"
      : stats.completed > 0
        ? "قيد الإكمال"
        : "ابدأ الآن";

  const remainingLabel =
    stats.remaining === 0
      ? "اكتمل الورد"
      : `بقي ${countLabel(stats.remaining, {
          one: "ذكر واحد مبارك",
          two: "ذكران مباركان",
          few: "أذكار مباركة",
          many: "ذكراً مباركاً",
        })}`;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="الأذكار والأدعية"
        onBack={() => router.navigate("/" as Href)}
        logo={
          <Image
            source={require("../../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 },
        ]}
      >
        {/* ١) تابع وردك */}
        <ContinueCard
          statusLabel={statusLabel}
          categoryTitle={activeCategory.title}
          positionLabel={stats.currentDhikr?.title ?? "—"}
          percentLabel={`مكتمل ${toArabicDigits(stats.percent)}%`}
          remainingLabel={remainingLabel}
          percent={stats.percent}
          onContinue={() =>
            go(
              `/azkar/session/${activeCategory.id}?start=${Math.max(stats.currentIndex, 0) + 1}`,
            )
          }
        />

        {/* ٢) أذكار اليوم */}
        <AzkarGroupCard
          tint="#F6EBD0"
          chipIcon={<SunMoon size={14} color={BROWN} />}
          chipLabel="اليوم والليلة"
          chipColor={BROWN}
          sideLabel={countLabel(dailyCategories.length, {
            one: "مجموعة رئيسية واحدة",
            two: "مجموعتان رئيسيتان",
            few: "مجموعات رئيسية",
            many: "مجموعة رئيسية",
          })}
          title="أذكار اليوم"
          description="أذكار ترافق يومك وتفيض على قلبك بالسكينة والبركة من بزوغ الفجر حتى المنام."
          watermark={<Sun size={84} color={BROWN} />}
          footer={
            <Pressable
              style={styles.footerLink}
              onPress={() => console.log("TODO: استعراض أذكار اليوم كاملة")}
            >
              <ArrowLeft size={14} color={BROWN} />
              <Text style={styles.footerLinkText}>استعراض أذكار اليوم كاملة</Text>
            </Pressable>
          }
        >
          <View style={styles.dayRow}>
            {dailyCategories.map((category) => {
              const Icon = CATEGORY_ICONS[category.id];

              return (
                <DayAzkarTile
                  key={category.id}
                  icon={Icon ? <Icon size={22} color={BROWN} /> : null}
                  title={category.title}
                  count={countLabel(category.dhikrs.length, DHIKR_FORMS)}
                  onPress={() => go(`/azkar/category/${category.id}`)}
                />
              );
            })}
          </View>
        </AzkarGroupCard>

        {/* ٣) أذكار العبادات */}
        <AzkarGroupCard
          tint="#DFF1E8"
          chipIcon={<BookOpen size={14} color={THEME.colors.primary} />}
          chipLabel="الشعائر والطاعات"
          chipColor={THEME.colors.primary}
          sideLabel={countLabel(worshipCategories.length, {
            one: "باب مبارك",
            two: "بابان مباركان",
            few: "أبواب مباركة",
            many: "باباً مباركاً",
          })}
          title="أذكار العبادات"
          description="أذكار ترفع شأن عباداتك، وتبني صلتك بربك في مسجده وصلاته وطهارته."
          watermark={<Landmark size={84} color={THEME.colors.primary} />}
        >
          <View style={styles.worshipGrid}>
            {chunk(worshipCategories, 2).map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((category) => {
                  const Icon = CATEGORY_ICONS[category.id];

                  return (
                    <WorshipTile
                      key={category.id}
                      icon={Icon ? <Icon size={16} color={THEME.colors.primary} /> : null}
                      title={category.title}
                      subtitle={category.subtitle}
                      onPress={() => go(`/azkar/category/${category.id}`)}
                    />
                  );
                })}

                {/* لو الصف فيه بطاقة وحدة، بنحط مكان فاضي لتضل بنص العرض */}
                {row.length === 1 && <View style={styles.filler} />}
              </View>
            ))}
          </View>
        </AzkarGroupCard>

        {/* ٤) أذكاري الخاصة  ← أخ للبطاقات (مو جوّا أي حلقة ولا صف) */}
        <LibrarySectionCard
          icon={<ListPlus size={20} color={BROWN} />}
          iconTint="#F5E6C4"
          title="أذكاري الخاصة"
          badge={
            customAzkar.length === 0 ? "جديد" : countLabel(customAzkar.length, DHIKR_FORMS)
          }
          badgeTint="#F5DCA8"
          badgeColor={BROWN}
          subtitle="أذكارك التي تضيفها بنفسك، وترجع إليها وقت ما تحتاج"
          footerIcon={<PenLine size={14} color={THEME.colors.textSecondary} />}
          footerText={
            latestCustom ? `آخر ما أضفت: «${customPreview}»` : "أضف أول ذكر لك"
          }
          actionLabel={customAzkar.length === 0 ? "ابدأ" : "عرض"}
          onPress={() => go("/azkar/custom")}
        />

        {/* ٥) بماذا تشعر اليوم؟ */}
        <View style={styles.section}>
          <View style={styles.overline}>
            <Sprout size={14} color={THEME.colors.textSecondary} />
            <Text style={styles.overlineText}>ملاذ الروح والوجدان</Text>
          </View>

          <Text style={styles.sectionTitle}>بماذا تشعر اليوم؟</Text>
          <Text style={styles.sectionSubtitle}>
            اختر ما يختلج في صدرك، ودع آيات الوحي ودعاء النبوة يبلسمان قلبك.
          </Text>

          <View style={styles.moodGrid}>
            {chunk(MOODS, 2).map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((mood) => (
                  <MoodCard
                    key={mood.id}
                    title={mood.title}
                    subtitle={mood.subtitle}
                    onPress={() => go(`/azkar/duas/${mood.id}`)}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>

        {/* ٦) الشكر والفرج */}
        <Pressable style={styles.banner} onPress={() => go("/azkar/duas/gratitude")}>
          <Sparkles size={26} color="#D9A441" fill="#F2CF7E" />

          <View style={styles.bannerTexts}>
            <Text style={styles.bannerTitle}>الشكر والفرج المستبشر</Text>
            <Text style={styles.bannerSubtitle}>
              أدعية الحمد والمزيد من فضل الله وعطاياه
            </Text>
          </View>

          <ArrowLeft size={18} color={BROWN} />
        </Pressable>

        {/* ٧) الأدعية المأثورة والجامعة */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>الأدعية المأثورة والجامعة</Text>

            <Pressable
              style={styles.viewAll}
              onPress={() => console.log("TODO: عرض كل الأدعية")}
            >
              <ArrowLeft size={14} color={THEME.colors.primary} />
              <Text style={styles.viewAllText}>عرض الكل</Text>
            </Pressable>
          </View>

          <Text style={styles.sectionSubtitle}>
            دعوات القرآن الخالدة وجوامع الكلم النبوي الشريف
          </Text>
        </View>

        <View style={styles.collections}>
          {featuredCollections.map((collection) => {
            const style = COLLECTION_STYLES[collection.id];
            const Icon = style?.icon;
            const preview = collection.duas[0];

            return (
              <DuaCollectionCard
                key={collection.id}
                icon={Icon ? <Icon size={18} color={style.color} /> : null}
                iconTint={style?.tint ?? "#EEEBE0"}
                title={collection.title}
                countLabel={countLabel(collection.duas.length, DUA_FORMS)}
                previewText={preview?.text ?? ""}
                previewSource={preview?.source ?? ""}
                onPress={() => go(`/azkar/duas/${collection.id}`)}
              />
            );
          })}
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
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 20,
  },

  dayRow: {
    flexDirection: "row-reverse",
    gap: 10,
  },
  worshipGrid: {
    gap: 10,
    paddingHorizontal: 24,
  },
  gridRow: {
    flexDirection: "row-reverse",
    gap: 12,
  },
  filler: {
    flex: 1,
  },
  footerLink: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 6,
  },
  footerLinkText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: BROWN,
  },

  section: {
    gap: 6,
  },
  overline: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  overlineText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  sectionHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 20,
    color: THEME.colors.text,
    textAlign: "right",
  },
  sectionSubtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  moodGrid: {
    gap: 12,
    marginTop: 10,
    paddingHorizontal: 24,
  },

  banner: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#F5E9C9",
  },
  bannerTexts: {
    flex: 1,
    alignItems: "flex-end",
    gap: 2,
  },
  bannerTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: BROWN,
  },
  bannerSubtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: "#8A6B3A",
    textAlign: "right",
  },

  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewAllText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  collections: {
    gap: 16,
  },
});