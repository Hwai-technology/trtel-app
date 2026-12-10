import { useMemo, useState } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Redirect, type Href } from "expo-router";
import { Search, ShieldCheck } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import type { Circle } from "@/constants/circles";
import { useAuth } from "@/context/AuthContext";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/components/ui/AppBar";
import AppFilterTabs from "@/components/ui/AppFilterTabs";
import AppChipTabs from "@/components/ui/AppChipTabs";
import AppInput from "@/components/ui/AppInput";

import {
  ADMIN_TAB_KEYS,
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
  const { t, formatDigits } = useTranslation();
  const { isAdmin } = useAuth();
  const { circles, requests, updateRequestStatus, toggleCircleActive } =
    useCircleRequests();

  const [activeTab, setActiveTab] = useState<AdminTab>("circles");
  const [circleFilter, setCircleFilter] = useState<CircleStateFilter>("all");
  const [query, setQuery] = useState("");
  const [statusOverrides, setStatusOverrides] = usePersistedState<
    Record<string, boolean>
  >("tarteel:admin-circle-active", {});

  const checkActive = (c: Circle) => isCircleActive(c, statusOverrides);
  const toggleActive = (c: Circle) => {
    setStatusOverrides((prev) => ({ ...prev, [c.id]: !checkActive(c) }));
    void toggleCircleActive(c).catch(() => {});
  };

  const stats = useMemo(
    () => computeAdminStats(circles, requests, statusOverrides),
    [circles, requests, statusOverrides],
  );
  const filteredCircles = useMemo(
    () => filterAdminCircles(circles, circleFilter, query, statusOverrides),
    [circles, circleFilter, query, statusOverrides],
  );
  const teachers = useMemo(
    () => groupAdminTeachers(circles, query, statusOverrides),
    [circles, query, statusOverrides],
  );

  if (!isAdmin) {
    return <Redirect href={"/" as Href} />;
  }

  const adminTabs = ADMIN_TAB_KEYS.map((tab) => ({
    label: t(tab.labelKey),
    value: tab.value,
  }));

  const filterChips = [
    { label: t("admin.filterAll"), value: "all", count: stats.totalCircles },
    { label: t("admin.filterActive"), value: "active", count: stats.activeCircles },
    { label: t("admin.filterPaused"), value: "paused", count: stats.pausedCircles },
    {
      label: t("admin.filterFull"),
      value: "full",
      count: circles.filter((c) => (c.enrolledStudents ?? 0) >= c.maxStudents)
        .length,
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("admin.dashboardTitle")}
        subtitle={t("admin.dashboardSubtitle")}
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
              <Text style={styles.adminBadgeText}>{t("admin.superAdminBadge")}</Text>
            </View>
            <Text style={styles.occupancyBadge}>
              {t("admin.occupancyLabel", {
                percent: formatDigits(stats.occupancyPercent),
              })}
            </Text>
          </View>

          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>
                {formatDigits(stats.totalCircles)}
              </Text>
              <Text style={styles.kpiLabel}>{t("admin.kpiTotalCircles")}</Text>
              <Text style={styles.kpiSub}>
                {t("admin.kpiCirclesBreakdown", {
                  active: formatDigits(stats.activeCircles),
                  paused: formatDigits(stats.pausedCircles),
                })}
              </Text>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>
                {formatDigits(stats.uniqueTeachers)}
              </Text>
              <Text style={styles.kpiLabel}>{t("admin.kpiTeachers")}</Text>
              <Text style={styles.kpiSub}>{t("admin.kpiTeachersSub")}</Text>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>
                {`${formatDigits(stats.totalStudents)}/${formatDigits(stats.totalCapacity)}`}
              </Text>
              <Text style={styles.kpiLabel}>{t("admin.kpiEnrolled")}</Text>
              <Text style={styles.kpiSub}>{t("admin.kpiEnrolledSub")}</Text>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>
                {formatDigits(stats.pendingRequests)}
              </Text>
              <Text style={styles.kpiLabel}>{t("admin.kpiPending")}</Text>
              <Text style={styles.kpiSub}>{t("admin.kpiPendingSub")}</Text>
            </View>
          </View>
        </View>

        <AppFilterTabs
          options={adminTabs}
          value={activeTab}
          onChange={(v) => setActiveTab(v as AdminTab)}
        />

        {activeTab !== "requests" ? (
          <AppInput
            value={query}
            onChangeText={setQuery}
            placeholder={
              activeTab === "circles"
                ? t("admin.searchCirclesPlaceholder")
                : t("admin.searchTeachersPlaceholder")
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
