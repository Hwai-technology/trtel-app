import { View, Text, Image, FlatList, StyleSheet } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useAdhkarData } from "@/hooks/useAdhkarData";
import { useAzkarProgress } from "@/context/AzkarProgressContext";
import { useTranslation } from "@/context/SettingsContext";
import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import RouteStub from "@/features/azkar/components/RouteStub";
import CategoryProgressCard from "@/features/azkar/components/CategoryProgressCard";
import ReadingCard, { type ReadingCardState } from "@/features/azkar/components/ReadingCard";

const TAB_BAR_HEIGHT = 64;

export default function CategoryScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, formatDigits } = useTranslation();
  const { getCategoryById, loading } = useAdhkarData();
  const { sessions, getStats, startSession } = useAzkarProgress();

  const category = getCategoryById(id);

  if (!category && loading) {
    return <RouteStub title={t("common.loading")} info={t("azkar.loadingAzkar")} />;
  }

  if (!category) return <RouteStub title={t("azkar.categoryNotFound")} />;

  const categoryTitle = category.titleKey ? t(category.titleKey) : category.title;
  const stats = getStats(category);
  const session = sessions[category.id];
  const hasDhikrs = stats.total > 0;
  const isFinished = hasDhikrs && stats.currentIndex === -1;

  const openSession = (index: number) =>
    router.push(`/azkar/session/${category.id}?start=${index + 1}` as Href);

  const openDhikr = (index: number) => {
    const alreadyThere = stats.started && session?.currentDhikrIndex === index;
    if (!alreadyThere) startSession(category, index);
    openSession(index);
  };

  const handleContinue = () => {
    if (isFinished) {
      startSession(category, 0, true);
      openSession(0);
      return;
    }
    openDhikr(stats.currentIndex);
  };

  const continueLabel = isFinished
    ? t("azkar.rereadWird")
    : stats.completed > 0
      ? t("azkar.continueFromDhikr", { num: formatDigits(stats.currentIndex + 1) })
      : t("azkar.startFromFirstDhikr");

  const remainingLabel =
    stats.remaining === 0
      ? t("azkar.wirdCompletedMsg")
      : t("azkar.wirdRemainingToFinish", { count: formatDigits(stats.remaining) });

  const durationLabel = category.estimatedMinutes
    ? t("azkar.estimatedMinutes", { minutes: formatDigits(category.estimatedMinutes) })
    : undefined;

  const getState = (index: number): ReadingCardState => {
    if (stats.completedIndexes.includes(index)) return "done";
    if (index === stats.currentIndex) return "current";
    return "pending";
  };

  const header = hasDhikrs ? (
    <View style={styles.header}>
      <CategoryProgressCard
        title={t("azkar.progressIn", { title: categoryTitle })}
        completedLabel={t("azkar.completedOfTotal", {
          completed: formatDigits(stats.completed),
          total: formatDigits(stats.total),
        })}
        percentLabel={`(${formatDigits(stats.percent)}%)`}
        percent={stats.percent}
        remainingLabel={remainingLabel}
        durationLabel={durationLabel}
      />

      <AppButton
        title={continueLabel}
        size="medium"
        onPress={handleContinue}
        icon={<ArrowLeft size={16} color="#FFFFFF" />}
      />

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>
          {t("azkar.textsOf", { title: categoryTitle })}
        </Text>
        <Text style={styles.sectionHint}>{t("azkar.tapDhikrHint")}</Text>
      </View>
    </View>
  ) : undefined;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={categoryTitle}
        subtitle={t("azkar.totalDhikrsCount", { count: formatDigits(stats.total) })}
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../../../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <FlatList
        data={category.dhikrs}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ReadingCard
            number={index + 1}
            title={t("azkar.dhikrNumber", { num: formatDigits(index + 1) })}
            text={item.text}
            repeat={item.repeat}
            source={item.sourceKey ? t(item.sourceKey) : item.source}
            state={getState(index)}
            onPress={() => openDhikr(index)}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <Text style={styles.empty}>{t("azkar.emptyCategory")}</Text>
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 },
        ]}
      />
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
  },
  header: {
    gap: 16,
    marginBottom: 16,
  },
  sectionRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
  },
  sectionHint: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  separator: {
    height: 14,
  },
  empty: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    paddingVertical: 32,
  },
  footer: {
    alignItems: "center",
    gap: 6,
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#ECE9DF",
  },
  quote: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  brand: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});
