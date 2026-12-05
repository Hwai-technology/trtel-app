import { useState } from "react";
import { View, Text, Image, FlatList, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { ArrowLeft, Search } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { getCollection, type Dua } from "@/constants/azkar";
import {
  countLabel,
  normalizeArabic,
  ordinalLabel,
  toArabicDigits,
} from "@/utils/arabic";
import { useDuaProgress } from "@/context/DuaProgressContext";
import AppBar from "@/components/ui/AppBar";
import AppButton from "@/components/ui/AppButton";
import AppInput from "@/components/ui/AppInput";
import RouteStub from "@/components/azkar/RouteStub";
import CategoryProgressCard from "@/components/azkar/CategoryProgressCard";
import ReadingCard from "@/components/azkar/ReadingCard";
import FooterNote from "@/components/azkar/FooterNote";

const TAB_BAR_HEIGHT = 64;

export default function DuasScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isRead, resetDuas } = useDuaProgress();
  const [query, setQuery] = useState("");

  const collection = getCollection(id);

  if (!collection) return <RouteStub title="المجموعة غير موجودة" />;

  const total = collection.duas.length;
  const readCount = collection.duas.filter((d) => isRead(d.id)).length;
  const firstUnreadIndex = collection.duas.findIndex((d) => !isRead(d.id));
  const allRead = total > 0 && firstUnreadIndex === -1;
  const percent = total === 0 ? 0 : Math.round((readCount / total) * 100);

  const openDua = (dua: Dua) =>
    router.push(`/azkar/dua/${dua.id}?collection=${collection.id}` as Href);

  const handleContinue = () => {
    if (allRead) {
      resetDuas(collection.duas.map((d) => d.id)); // قراءة جديدة من الأول
      openDua(collection.duas[0]);
      return;
    }
    openDua(collection.duas[Math.max(firstUnreadIndex, 0)]);
  };

  const continueLabel = allRead
    ? "إعادة قراءة الأدعية"
    : readCount > 0
      ? `متابعة القراءة من الدعاء ${ordinalLabel(firstUnreadIndex + 1)}`
      : "ابدأ القراءة من الدعاء الأول";

  const remainingLabel =
    total - readCount === 0
      ? "قرأت كل الأدعية، تقبّل الله منك"
      : `بقي ${countLabel(total - readCount, {
          one: "دعاء واحد",
          two: "دعاءان",
          few: "أدعية",
          many: "دعاءً",
        })} للقراءة`;

  // البحث: بنحافظ على رقم الدعاء الأصلي (الدعاء الثالث يضل ثالث لو ظهر لحاله)
  const needle = normalizeArabic(query);
  const items = collection.duas
    .map((dua, index) => ({ dua, index }))
    .filter(
      ({ dua }) =>
        needle === "" ||
        normalizeArabic(`${dua.text} ${dua.subtitle ?? ""}`).includes(needle),
    );

  const header = (
    <View style={styles.header}>
      <AppInput
        value={query}
        onChangeText={setQuery}
        placeholder="ابحث في الأدعية..."
        icon={<Search size={20} color={THEME.colors.textSecondary} />}
      />

      {/* أثناء البحث منخبّي التقدّم عشان نركّز على النتائج */}
      {needle === "" && total > 0 && (
        <>
          <CategoryProgressCard
            title={`تقدّمك في ${collection.title}`}
            completedLabel={`${toArabicDigits(readCount)} من ${toArabicDigits(total)}`}
            percentLabel={`(${toArabicDigits(percent)}٪)`}
            percent={percent}
            remainingLabel={remainingLabel}
          />

          <AppButton
            title={continueLabel}
            size="medium"
            onPress={handleContinue}
            icon={<ArrowLeft size={16} color="#FFFFFF" />}
          />
        </>
      )}

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>{`نصوص ${collection.title}`}</Text>
        <Text style={styles.sectionHint}>اضغط على أي دعاء لفتحه</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={collection.title}
        subtitle={`العدد الإجمالي: ${countLabel(total, {
          one: "دعاء مبارك واحد",
          two: "دعاءان مباركان",
          few: "أدعية مباركة",
          many: "دعاءً مباركاً",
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
        data={items}
        keyExtractor={(item) => item.dua.id}
        renderItem={({ item }) => (
          <ReadingCard
            number={item.index + 1}
            title={`الدعاء ${ordinalLabel(item.index + 1)}`}
            subtitle={item.dua.subtitle}
            text={item.dua.text}
            source={item.dua.source}
            state={isRead(item.dua.id) ? "done" : "pending"}
            actionLabel="فتح الدعاء"
            onPress={() => openDua(item.dua)}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {needle === ""
              ? "لا توجد أدعية مضافة لهذه المجموعة حالياً."
              : "لا توجد أدعية مطابقة لبحثك."}
          </Text>
        }
        ListFooterComponent={<FooterNote />}
        keyboardShouldPersistTaps="handled"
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
});