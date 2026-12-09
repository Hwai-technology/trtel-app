import { View, Text, Image, Pressable, ScrollView } from "react-native";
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

import {
  BROWN,
  DHIKR_FORMS,
  DUA_FORMS,
  formatCustomPreview,
  getAzkarProgressLabels,
  TAB_BAR_HEIGHT,
} from "./helpers";
import { styles } from "./styles";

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

  const customPreview = customAzkar[0] ? formatCustomPreview(customAzkar[0].text) : "";

  const go = (path: string) => router.push(path as Href);

  const { statusLabel, remainingLabel } = getAzkarProgressLabels({
    total: stats.total,
    completed: stats.completed,
    remaining: stats.remaining,
    started: stats.completed > 0,
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="الأذكار والأدعية"
        onBack={() => router.navigate("/" as Href)}
        logo={
          <Image
            source={require("../../assets/images/trtel_logo (1).png")}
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
              onPress={() => go("/azkar/category/morning")}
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
            customPreview ? `آخر ما أضفت: «${customPreview}»` : "أضف أول ذكر لك"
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
              onPress={() => go("/azkar/duas/quran")}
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
