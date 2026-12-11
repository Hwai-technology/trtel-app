import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useResponsive } from "@/hooks/useResponsive";
import { router, type Href } from "expo-router";
import {
  ArrowLeft,
  BookOpen,
  Landmark,
  ListPlus,
  PenLine,
  Search,
  Sprout,
  Sparkles,
  Sun,
  SunMoon,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { DUA_COLLECTIONS, MOODS } from "@/constants/azkar";
import { chunk } from "@/utils/array";
import { normalizeArabic } from "@/utils/arabic";
import { useAdhkarData } from "@/hooks/useAdhkarData";
import { useAzkarProgress } from "@/context/AzkarProgressContext";
import { useCustomAzkar } from "@/context/CustomAzkarContext";
import { useTranslation } from "@/context/SettingsContext";
import AppBar from "@/shared/ui/AppBar";
import AppInput from "@/shared/ui/AppInput";
import LibrarySectionCard from "@/shared/ui/LibrarySectionCard";

import AzkarGroupCard from "@/features/azkar/components/AzkarGroupCard";
import { DayAzkarTile, WorshipTile } from "@/features/azkar/components/AzkarTiles";
import MoodCard from "@/features/azkar/components/MoodCard";
import DuaCollectionCard from "@/features/azkar/components/DuaCollectionCard";
import { CATEGORY_ICONS, COLLECTION_STYLES } from "@/features/azkar/components/icons";
import ContinueCard from "@/features/azkar/components/ContinueCard";

import {
  BROWN,
  formatCustomPreview,
  getAzkarProgressLabels,
  TAB_BAR_HEIGHT,
} from "./helpers";
import { styles } from "./styles";

export default function AzkarHomeScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t, formatDigits } = useTranslation();
  const { categories, loading: loadingAdhkar, getCategoryById } = useAdhkarData();
  const { lastCategoryId, getStats } = useAzkarProgress();
  const { customAzkar } = useCustomAzkar();
  const [hisnQuery, setHisnQuery] = useState("");
  const [showAllHisn, setShowAllHisn] = useState(false);

  const dailyCategories = useMemo(
    () => categories.filter((c) => c.group === "daily"),
    [categories],
  );
  const worshipCategories = useMemo(
    () => categories.filter((c) => c.group === "worship" && !c.id.startsWith("hisn-")),
    [categories],
  );
  const hisnCategories = useMemo(() => {
    const allHisn = categories.filter((c) => c.id.startsWith("hisn-"));
    const needle = normalizeArabic(hisnQuery.trim());
    if (!needle) return allHisn;
    return allHisn.filter((c) => normalizeArabic(c.title).includes(needle));
  }, [categories, hisnQuery]);
  const visibleHisn = showAllHisn ? hisnCategories : hisnCategories.slice(0, 8);
  const featuredCollections = DUA_COLLECTIONS.filter((c) => c.group === "featured");

  const activeCategory =
    getCategoryById(lastCategoryId ?? undefined) ?? dailyCategories[0] ?? categories[0];
  const stats = getStats(activeCategory);

  const customPreview = customAzkar[0] ? formatCustomPreview(customAzkar[0].text) : "";

  const go = (path: string) => router.push(path as Href);

  const { statusLabel, remainingLabel } = getAzkarProgressLabels(
    {
      total: stats.total,
      completed: stats.completed,
      remaining: stats.remaining,
      started: stats.completed > 0,
    },
    t,
    formatDigits,
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("azkar.pageTitle")}
        onBack={() => router.navigate("/" as Href)}
        logo={
          <Image
            source={require("../../../../assets/images/trtel_logo (1).png")}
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
        <ContinueCard
          statusLabel={statusLabel}
          categoryTitle={
            activeCategory.titleKey ? t(activeCategory.titleKey) : activeCategory.title
          }
          positionLabel={
            stats.currentDhikr?.titleKey
              ? t(stats.currentDhikr.titleKey)
              : (stats.currentDhikr?.title ?? "—")
          }
          percentLabel={t("azkar.completedPercent", {
            percent: formatDigits(stats.percent),
          })}
          remainingLabel={remainingLabel}
          percent={stats.percent}
          onContinue={() =>
            go(
              `/azkar/session/${activeCategory.id}?start=${Math.max(stats.currentIndex, 0) + 1}`,
            )
          }
        />

        <AzkarGroupCard
          tint="#F6EBD0"
          chipIcon={<SunMoon size={14} color={BROWN} />}
          chipLabel={t("azkar.dayChip")}
          chipColor={BROWN}
          sideLabel={t("azkar.dayCount", {
            count: formatDigits(dailyCategories.length),
          })}
          title={t("azkar.dayTitle")}
          description={t("azkar.dayDesc")}
          watermark={<Sun size={84} color={BROWN} />}
          footer={
            <Pressable
              style={styles.footerLink}
              onPress={() => go("/azkar/category/morning")}
            >
              <ArrowLeft size={14} color={BROWN} />
              <Text style={styles.footerLinkText}>{t("azkar.viewAllDay")}</Text>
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
                  title={category.titleKey ? t(category.titleKey) : category.title}
                  count={t("azkar.dhikrCount", {
                    count: formatDigits(category.dhikrs.length),
                  })}
                  onPress={() => go(`/azkar/category/${category.id}`)}
                />
              );
            })}
          </View>
        </AzkarGroupCard>

        <AzkarGroupCard
          tint="#DFF1E8"
          chipIcon={<BookOpen size={14} color={THEME.colors.primary} />}
          chipLabel={t("azkar.worshipChip")}
          chipColor={THEME.colors.primary}
          sideLabel={t("azkar.worshipCount", {
            count: formatDigits(worshipCategories.length),
          })}
          title={t("azkar.worshipTitle")}
          description={t("azkar.worshipDesc")}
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
                      title={category.titleKey ? t(category.titleKey) : category.title}
                      subtitle={
                        category.subtitleKey ? t(category.subtitleKey) : category.subtitle
                      }
                      onPress={() => go(`/azkar/category/${category.id}`)}
                    />
                  );
                })}

                {row.length === 1 && <View style={styles.filler} />}
              </View>
            ))}
          </View>
        </AzkarGroupCard>

        <LibrarySectionCard
          icon={<ListPlus size={20} color={BROWN} />}
          iconTint="#F5E6C4"
          title={t("azkar.customTitle")}
          badge={
            customAzkar.length === 0
              ? t("azkar.customNewBadge")
              : t("azkar.customCount", { count: formatDigits(customAzkar.length) })
          }
          badgeTint="#F5DCA8"
          badgeColor={BROWN}
          subtitle={t("azkar.customSubtitle")}
          footerIcon={<PenLine size={14} color={THEME.colors.textSecondary} />}
          footerText={
            customPreview
              ? t("azkar.customLastAdded", { preview: customPreview })
              : t("azkar.customAddFirst")
          }
          actionLabel={
            customAzkar.length === 0 ? t("azkar.customStart") : t("azkar.customView")
          }
          onPress={() => go("/azkar/custom")}
        />

        <View style={styles.section}>
          <View style={styles.overline}>
            <Sprout size={14} color={THEME.colors.textSecondary} />
            <Text style={styles.overlineText}>{t("azkar.feelingsOverline")}</Text>
          </View>

          <Text style={styles.sectionTitle}>{t("azkar.feelingsTitle")}</Text>
          <Text style={styles.sectionSubtitle}>{t("azkar.feelingsDesc")}</Text>

          <View style={styles.moodGrid}>
            {chunk(MOODS, 2).map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((mood) => (
                  <MoodCard
                    key={mood.id}
                    title={mood.titleKey ? t(mood.titleKey) : mood.title}
                    subtitle={mood.subtitleKey ? t(mood.subtitleKey) : mood.subtitle}
                    onPress={() => go(`/azkar/duas/${mood.id}`)}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>

        <Pressable style={styles.banner} onPress={() => go("/azkar/duas/gratitude")}>
          <Sparkles size={26} color="#D9A441" fill="#F2CF7E" />

          <View style={styles.bannerTexts}>
            <Text style={styles.bannerTitle}>{t("azkar.gratitudeBannerTitle")}</Text>
            <Text style={styles.bannerSubtitle}>
              {t("azkar.gratitudeBannerDesc")}
            </Text>
          </View>

          <ArrowLeft size={18} color={BROWN} />
        </Pressable>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t("azkar.duasTitle")}</Text>

            <Pressable
              style={styles.viewAll}
              onPress={() => go("/azkar/duas/quran")}
            >
              <ArrowLeft size={14} color={THEME.colors.primary} />
              <Text style={styles.viewAllText}>{t("home.viewAll")}</Text>
            </Pressable>
          </View>

          <Text style={styles.sectionSubtitle}>{t("azkar.duasDesc")}</Text>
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
                title={
                  collection.titleKey ? t(collection.titleKey) : collection.title
                }
                countLabel={t("azkar.duaCount", {
                  count: formatDigits(collection.duas.length),
                })}
                previewText={preview?.text ?? ""}
                previewSource={
                  preview?.sourceKey ? t(preview.sourceKey) : (preview?.source ?? "")
                }
                onPress={() => go(`/azkar/duas/${collection.id}`)}
              />
            );
          })}
        </View>

        <AzkarGroupCard
          tint="#E6F2EE"
          chipIcon={<BookOpen size={14} color={THEME.colors.primary} />}
          chipLabel={t("azkar.hisnSectionChip")}
          chipColor={THEME.colors.primary}
          sideLabel={t("azkar.hisnChaptersCount", {
            count: formatDigits(hisnCategories.length),
          })}
          title={t("azkar.hisnSectionTitle")}
          description={t("azkar.hisnSectionDesc")}
          watermark={<BookOpen size={84} color={THEME.colors.primary} />}
        >
          <View style={{ gap: 10 }}>
            <AppInput
              value={hisnQuery}
              onChangeText={setHisnQuery}
              placeholder={t("azkar.hisnSearchPlaceholder")}
              icon={<Search size={18} color={THEME.colors.textSecondary} />}
            />

            {loadingAdhkar && hisnCategories.length === 0 ? (
              <View style={{ paddingVertical: 18, alignItems: "center", gap: 8 }}>
                <ActivityIndicator color={THEME.colors.primary} />
                <Text style={styles.sectionSubtitle}>{t("azkar.loadingAzkar")}</Text>
              </View>
            ) : (
              <View style={styles.worshipGrid}>
                {chunk(visibleHisn, 2).map((row, rowIndex) => (
                  <View key={rowIndex} style={styles.gridRow}>
                    {row.map((category) => (
                      <WorshipTile
                        key={category.id}
                        icon={<BookOpen size={16} color={THEME.colors.primary} />}
                        title={category.title}
                        subtitle={t("azkar.dhikrCount", {
                          count: formatDigits(category.dhikrs.length),
                        })}
                        onPress={() => go(`/azkar/category/${category.id}`)}
                      />
                    ))}
                    {row.length === 1 && <View style={styles.filler} />}
                  </View>
                ))}
              </View>
            )}

            {hisnCategories.length > 8 ? (
              <Pressable
                style={styles.footerLink}
                onPress={() => setShowAllHisn((prev) => !prev)}
              >
                <Text
                  style={[styles.footerLinkText, { color: THEME.colors.primary }]}
                >
                  {showAllHisn
                    ? t("azkar.hisnShowLess")
                    : `${t("azkar.hisnShowMore")} (${formatDigits(hisnCategories.length)})`}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </AzkarGroupCard>
      </ScrollView>
    </SafeAreaView>
  );
}
