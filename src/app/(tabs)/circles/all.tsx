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
  CIRCLES,
  STATUS_FILTERS,
  type StatusFilter,
} from "@/constants/circles";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useResponsive } from "@/hooks/useResponsive";
import { normalizeArabic, toArabicDigits } from "@/utils/arabic";
import AppBar from "@/components/ui/AppBar";
import AppInput from "@/components/ui/AppInput";
import AppFilterTabs from "@/components/ui/AppFilterTabs";
import CircleCard from "@/components/circles/CircleCard";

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
  const { getStatus } = useCircleRequests();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const needle = normalizeArabic(query.trim());
  const circles = CIRCLES.filter((c) => {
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
        title="جميع الحلقات"
        badge={`${toArabicDigits(circles.length)} حلقة`}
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
          placeholder="ابحث عن حلقة أو معلم..."
          icon={<Search size={18} color={THEME.colors.textSecondary} />}
        />

        <AppFilterTabs
          options={STATUS_FILTERS}
          value={statusFilter}
          onChange={(v) => setStatusFilter(v as StatusFilter)}
        />

        <View style={styles.list}>
          {circles.map((circle) => {
            const status = getStatus(circle);
            return (
              <CircleCard
                key={circle.id}
                circle={circle}
                status={status}
                onPress={() =>
                  router.push(
                    (status === "accepted"
                      ? `/joined-circle/${circle.id}`
                      : `/circle-details/${circle.id}`) as Href,
                  )
                }
              />
            );
          })}

          {circles.length === 0 ? (
            <Text style={styles.empty}>
              {needle
                ? "لا توجد حلقات مطابقة لبحثك."
                : "لا توجد حلقات ضمن هذا التصنيف."}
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
