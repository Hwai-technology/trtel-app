import { View, Text, Image, FlatList, StyleSheet } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { getCategory } from "@/constants/azkar";
import { countLabel, ordinalLabel, toArabicDigits } from "@/utils/arabic";
import { useAzkarProgress } from "@/context/AzkarProgressContext";
import AppBar from "@/components/ui/AppBar";
import AppButton from "@/components/ui/AppButton";
import RouteStub from "@/components/azkar/RouteStub";
import CategoryProgressCard from "@/components/azkar/CategoryProgressCard";
// 1) الـ imports
import ReadingCard, { type ReadingCardState } from "@/components/azkar/ReadingCard";
import FooterNote from "@/components/azkar/FooterNote";
// واحذفي سطر import DhikrCard
const TAB_BAR_HEIGHT = 64;

export default function CategoryScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sessions, getStats, startSession } = useAzkarProgress();

  const category = getCategory(id);

  if (!category) return <RouteStub title="القسم غير موجود" />;

  const stats = getStats(category);
  const session = sessions[category.id];
  const hasDhikrs = stats.total > 0;
  const isFinished = hasDhikrs && stats.currentIndex === -1;

  const openSession = (index: number) =>
    router.push(`/azkar/session/${category.id}?start=${index + 1}` as Href);

  // فتح ذكر معيّن: بننقل المؤشر إلو (بدون ما نمسح اللي خلصتيه)
  const openDhikr = (index: number) => {
    const alreadyThere = stats.started && session?.currentDhikrIndex === index;
    if (!alreadyThere) startSession(category, index);
    openSession(index);
  };

  const handleContinue = () => {
    if (isFinished) {
      startSession(category, 0, true); // ورد جديد من الأول
      openSession(0);
      return;
    }
    openDhikr(stats.currentIndex);
  };

  const continueLabel = isFinished
    ? "إعادة قراءة الورد"
    : stats.completed > 0
      ? `متابعة القراءة من الذكر ${ordinalLabel(stats.currentIndex + 1)}`
      : "ابدأ القراءة من الذكر الأول";

  const remainingLabel =
    stats.remaining === 0
      ? "اكتمل الورد، تقبّل الله منك"
      : `بقي ${countLabel(stats.remaining, {
          one: "ذكر واحد",
          two: "ذكران",
          few: "أذكار",
          many: "ذكراً",
        })} لاكتمال الورد`;

  const durationLabel = category.estimatedMinutes
    ? `المدة المقدرة: ${countLabel(category.estimatedMinutes, {
        one: "دقيقة واحدة",
        two: "دقيقتان",
        few: "دقائق",
        many: "دقيقة",
      })}`
    : undefined;

  const getState = (index: number): ReadingCardState  => {
    if (stats.completedIndexes.includes(index)) return "done";
    if (index === stats.currentIndex) return "current";
    return "pending";
  };

  const header = hasDhikrs ? (
    <View style={styles.header}>
      <CategoryProgressCard
        title={`تقدّمك في ${category.title}`}
        completedLabel={`${toArabicDigits(stats.completed)} من ${toArabicDigits(stats.total)}`}
        percentLabel={`(${toArabicDigits(stats.percent)}٪)`}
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
        <Text style={styles.sectionTitle}>{`نصوص ${category.title}`}</Text>
        <Text style={styles.sectionHint}>اضغط على أي ذكر لقراءته بالمسبحة</Text>
      </View>
    </View>
  ) : undefined;

  const footer = (
    <View style={styles.footer}>
      <Text style={styles.quote}>
        «أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ»
      </Text>
      <Text style={styles.brand}>تطبيق ترتيل · رفيقك القرآني والروحي</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={category.title}
        subtitle={`العدد الإجمالي: ${countLabel(stats.total, {
          one: "ذكر مبارك واحد",
          two: "ذكران مباركان",
          few: "أذكار مباركة",
          many: "ذكراً مباركاً",
        })}`}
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
                title={`الذكر ${toArabicDigits(index + 1)}`}
            text={item.text}
            repeat={item.repeat}
            source={item.source}
            state={getState(index)}
            onPress={() => openDhikr(index)}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <Text style={styles.empty}>
            لا توجد أذكار مضافة لهذا القسم حالياً.
          </Text>
        }
        // ListFooterComponent={footer}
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
