import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import { Search } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  STATUS_FILTERS,
  type StatusFilter,
} from "@/constants/circles";
import { useAuth } from "@/context/AuthContext";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import { normalizeArabic } from "@/utils/arabic";
import { canManageCircle, isCircleTeacherOwner } from "@/utils/circleOwnership";
import AppBar from "@/shared/ui/AppBar";
import AppInput from "@/shared/ui/AppInput";
import AppFilterTabs from "@/shared/ui/AppFilterTabs";
import CircleCard from "@/features/circles/components/CircleCard";
import MaqraaGuestGate from "@/features/circles/components/MaqraaGuestGate";

const TAB_BAR_HEIGHT = 72;

const logo = (
  <Image
    source={require("../../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AllCirclesScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { t, formatDigits } = useTranslation();
  const { circles: allCircles, getStatus } = useCircleRequests();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  if (!isAuthenticated) {
    return <MaqraaGuestGate />;
  }

  const statusOptions = STATUS_FILTERS.map((opt) => ({
    label: t(opt.labelKey),
    value: opt.value,
  }));

  const needle = normalizeArabic(query.trim());
  const circles = allCircles.filter((c) => {
    const matchesStatus = statusFilter === "all" || getStatus(c) === statusFilter;
    const matchesQuery =
      !needle ||
      normalizeArabic(`${c.id} ${c.title} ${c.teacherName} ${c.category}`).includes(
        needle,
      );
    return matchesStatus && matchesQuery;
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("circles.allCircles")}
        badge={t("circles.circlesCount", { count: formatDigits(circles.length) })}
        logo={logo}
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
        <AppInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("circles.searchAllPlaceholder")}
          icon={<Search size={18} color={THEME.colors.textSecondary} />}
        />

        <AppFilterTabs
          options={statusOptions}
          value={statusFilter}
          onChange={(v) => setStatusFilter(v as StatusFilter)}
        />

        <View style={styles.list}>
          {circles.map((circle) => {
            const isTeacherOwner = isCircleTeacherOwner(circle, user);
            const isManager = canManageCircle(circle, user);
            const status = isAdmin
              ? "admin"
              : isTeacherOwner
                ? "owner"
                : getStatus(circle);
            return (
              <CircleCard
                key={circle.id}
                circle={circle}
                status={status}
                onPress={() =>
                  router.push(
                    (isManager || getStatus(circle) === "accepted"
                      ? `/joined-circle/${circle.id}`
                      : `/circle-details/${circle.id}`) as Href,
                  )
                }
              />
            );
          })}

          {circles.length === 0 ? (
            <Text style={styles.empty}>
              {needle ? t("circles.emptySearch") : t("circles.emptyCategory")}
            </Text>
          ) : null}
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
    gap: THEME.spacing.md,
  },
  list: {
    gap: THEME.spacing.md,
  },
  empty: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    paddingVertical: 32,
  },
});
