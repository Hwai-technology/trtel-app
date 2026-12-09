import { useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useResponsive } from "@/hooks/useResponsive";
import { router, type Href } from "expo-router";
import { BadgeCheck, Search } from "lucide-react-native";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { THEME } from "@/constants/theme";
import {
  CIRCLES,
  STATUS_FILTERS,
  type StatusFilter,
} from "@/constants/circles";
import { normalizeArabic, toEnglishDigits } from "@/utils/arabic";
import AppBar from "@/components/ui/AppBar";
import AppInput from "@/components/ui/AppInput";
import AppFilterTabs from "@/components/ui/AppFilterTabs";
import PortalCard from "@/components/circles/PortalCard";
import SpaceCard from "@/components/circles/SpaceCard";
import CircleCard from "@/components/circles/CircleCard";

const TAB_BAR_HEIGHT = 64;

export default function CirclesHomeScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { getStatus } = useCircleRequests();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const go = (path: string) => router.push(path as Href);
  const pendingRequests = CIRCLES.filter(
    (c) => getStatus(c) === "pending",
  ).length;
  const activeCircles = CIRCLES.filter(
    (c) => getStatus(c) === "accepted",
  ).length;
  //   const matchesStatus =
  //     statusFilter === "all" || getStatus(circle) === statusFilter;
  // الفلترة: الحالة AND البحث (لازم يتحقق الاتنين)
  const needle = normalizeArabic(toEnglishDigits(query));
  const circles = CIRCLES.filter((circle) => {
    const matchesStatus =
      statusFilter === "all" || getStatus(circle) === statusFilter;

    const matchesQuery =
      needle === "" ||
      normalizeArabic(
        `${circle.id} ${circle.title} ${circle.teacherName} ${circle.category}`,
      ).includes(needle);

    return matchesStatus && matchesQuery;
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="المقرأة"
        subtitle="حلقات القرآن الكريم"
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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 },
        ]}
      >
        {/* ١) البوابة */}
        <PortalCard
          badge="بوابة الحلقات القرآنية"
          title="رحلتك مع القرآن تبدأ من هنا"
          description="اكتشف حلقات القرآن وانضم إلى الحلقة المناسبة لك، وتعلم الحفظ والتلاوة بإشراف نخبة من المعلمين المعتمدين."
        />

        {/* ٢) مساحاتي القرآنية */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>مساحاتي القرآنية</Text>

          <View style={styles.spacesRow}>
            <SpaceCard
              badge={
                pendingRequests > 0
                  ? `${pendingRequests} قيد المراجعة`
                  : "لا طلبات"
              }
              badgeTone={pendingRequests > 0 ? "green" : "gray"}
              title="طلباتي"
              description="تابع حالة طلبات الانضمام إلى الحلقات."
              actionLabel="فتح الطلبات"
              onPress={() => go("/circle-requests")}
            />

            <SpaceCard
              badge={
                activeCircles > 0 ? `${activeCircles} حلقة نشطة` : "لا حلقات"
              }
              badgeTone="gray"
              title="حلقاتي"
              description="الوصول إلى الحلقات التي انضممت إليها."
              actionLabel="دخول الحلقات"
              onPress={() => go("/circles/my-circles")}
            />
          </View>
        </View>

        {/* ٣) استكشف الحلقات: بحث + تابات + قائمة */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>استكشف الحلقات</Text>

          <AppInput
            value={query}
            onChangeText={setQuery}
            placeholder="ابحث عن حلقة أو معلم"
            icon={<Search size={20} color={THEME.colors.textSecondary} />}
          />

          <AppFilterTabs
            options={STATUS_FILTERS}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as StatusFilter)}
          />

          <View style={styles.list}>
            {circles.map((circle) => (
              <CircleCard
                key={circle.id}
                circle={circle}
                status={getStatus(circle)}
                onPress={() =>
                  go(
                    getStatus(circle) === "accepted"
                      ? `/joined-circle/${circle.id}`
                      : `/circle-details/${circle.id}`,
                  )
                }
              />
            ))}

            {circles.length === 0 && (
              <Text style={styles.empty}>
                {needle !== ""
                  ? "لا توجد حلقات مطابقة لبحثك."
                  : "لا توجد حلقات ضمن هذا التصنيف."}
              </Text>
            )}
          </View>
        </View>

        {/* ٤) ملاحظة بالآخر */}
        <View style={styles.footerNote}>
          <BadgeCheck size={16} color="#C9A24D" />
          <Text style={styles.footerNoteText}>
            جميع حلقات المقرأة معتمدة وتخضع لضوابط التلاوة الموثوقة
          </Text>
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

  section: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    color: THEME.colors.text,
    textAlign: "right",
  },

  spacesRow: {
    flexDirection: "row-reverse",
    gap: 12,
  },
  list: {
    gap: 12,
  },
  empty: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    paddingVertical: 24,
  },

  footerNote: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
  },
  footerNoteText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});
