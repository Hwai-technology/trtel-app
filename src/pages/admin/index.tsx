import { useMemo, useState } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Search, ShieldCheck } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { CIRCLES, type Circle } from "@/constants/circles";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useResponsive } from "@/hooks/useResponsive";
import { toArabicDigits } from "@/utils/arabic";
import AppBar from "@/components/ui/AppBar";
import AppFilterTabs from "@/components/ui/AppFilterTabs";
import AppChipTabs from "@/components/ui/AppChipTabs";
import AppInput from "@/components/ui/AppInput";

import {
  ADMIN_TABS,
  computeAdminStats,
  filterAdminCircles,
  groupAdminTeachers,
  isCircleActive,
  type AdminTab,
  type CircleStateFilter,
} from "./helpers";
import { styles } from "./styles";
import CirclesTab from "./CirclesTab";
import { RequestsTab, TeachersTab } from "./Tabs";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AdminDashboardPage() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { requests, updateRequestStatus } = useCircleRequests();

  const [activeTab, setActiveTab] = useState<AdminTab>("circles");
  const [circleFilter, setCircleFilter] = useState<CircleStateFilter>("all");
  const [query, setQuery] = useState("");
  const [statusOverrides, setStatusOverrides] = usePersistedState<
    Record<string, boolean>
  >("tarteel:admin-circle-active", {});

  const checkActive = (c: Circle) => isCircleActive(c, statusOverrides);
  const toggleActive = (c: Circle) =>
    setStatusOverrides((prev) => ({ ...prev, [c.id]: !checkActive(c) }));

  const stats = useMemo(
    () => computeAdminStats(requests, statusOverrides),
    [requests, statusOverrides],
  );
  const filteredCircles = useMemo(
    () => filterAdminCircles(circleFilter, query, statusOverrides),
    [circleFilter, query, statusOverrides],
  );
  const teachers = useMemo(
    () => groupAdminTeachers(query, statusOverrides),
    [query, statusOverrides],
  );

  const filterChips = [
    { label: "الكل", value: "all", count: stats.totalCircles },
    { label: "تعمل", value: "active", count: stats.activeCircles },
    { label: "متوقفة", value: "paused", count: stats.pausedCircles },
    {
      label: "مكتملة",
      value: "full",
      count: CIRCLES.filter((c) => (c.enrolledStudents ?? 0) >= c.maxStudents)
        .length,
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="لوحة تحكم الإدارة"
        subtitle="إدارة الحلقات والمعلمين والطلبات"
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + THEME.spacing.xxxl },
        ]}
      >
        <View style={styles.heroBanner}>
          <View style={styles.heroHeaderRow}>
            <View style={styles.adminBadge}>
              <ShieldCheck size={14} color={THEME.colors.gold} />
              <Text style={styles.adminBadgeText}>وضع المشرف العام</Text>
            </View>
            <Text style={styles.occupancyBadge}>
              {`الإشغال ${toArabicDigits(stats.occupancyPercent)}%`}
            </Text>
          </View>

          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>
                {toArabicDigits(stats.totalCircles)}
              </Text>
              <Text style={styles.kpiLabel}>إجمالي الحلقات</Text>
              <Text style={styles.kpiSub}>
                {`${toArabicDigits(stats.activeCircles)} تعمل · ${toArabicDigits(stats.pausedCircles)} متوقفة`}
              </Text>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>
                {toArabicDigits(stats.uniqueTeachers)}
              </Text>
              <Text style={styles.kpiLabel}>المعلمون</Text>
              <Text style={styles.kpiSub}>نخبة معتمدة</Text>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>
                {`${toArabicDigits(stats.totalStudents)}/${toArabicDigits(stats.totalCapacity)}`}
              </Text>
              <Text style={styles.kpiLabel}>الطلاب المسجلون</Text>
              <Text style={styles.kpiSub}>من الطاقة الاستيعابية</Text>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>
                {toArabicDigits(stats.pendingRequests)}
              </Text>
              <Text style={styles.kpiLabel}>طلبات معلّقة</Text>
              <Text style={styles.kpiSub}>بانتظار المراجعة</Text>
            </View>
          </View>
        </View>

        <AppFilterTabs
          options={ADMIN_TABS}
          value={activeTab}
          onChange={(v) => setActiveTab(v as AdminTab)}
        />

        {activeTab !== "requests" ? (
          <AppInput
            value={query}
            onChangeText={setQuery}
            placeholder={
              activeTab === "circles"
                ? "ابحث باسم الحلقة أو المعلم أو الرقم..."
                : "ابحث باسم المعلم..."
            }
            icon={<Search size={18} color={THEME.colors.textSecondary} />}
          />
        ) : null}

        {activeTab === "circles" ? (
          <View style={styles.section}>
            <AppChipTabs
              options={filterChips}
              value={circleFilter}
              onChange={(v) => setCircleFilter(v as CircleStateFilter)}
            />
            <CirclesTab
              circles={filteredCircles}
              isCircleActive={checkActive}
              onToggleActive={toggleActive}
            />
          </View>
        ) : null}

        {activeTab === "teachers" ? (
          <TeachersTab teachers={teachers} isCircleActive={checkActive} />
        ) : null}

        {activeTab === "requests" ? (
          <RequestsTab
            requests={requests}
            onUpdateStatus={updateRequestStatus}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
