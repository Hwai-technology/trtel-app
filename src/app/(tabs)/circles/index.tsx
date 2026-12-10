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
import { useTranslation } from "@/context/SettingsContext";
import { THEME } from "@/constants/theme";
import {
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
  const { t, formatDigits } = useTranslation();
  const { circles: allCircles, getStatus } = useCircleRequests();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const statusOptions = STATUS_FILTERS.map((opt) => ({
    label: t(opt.labelKey),
    value: opt.value,
  }));

  const go = (path: string) => router.push(path as Href);
  const pendingRequests = allCircles.filter(
    (c) => getStatus(c) === "pending",
  ).length;
  const activeCircles = allCircles.filter(
    (c) => getStatus(c) === "accepted",
  ).length;
  const needle = normalizeArabic(toEnglishDigits(query));
  const circles = allCircles.filter((circle) => {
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
        title={t("circles.hubTitle")}
        subtitle={t("circles.hubSubtitle")}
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
        <PortalCard
          badge={t("circles.heroBadge")}
          title={t("circles.heroTitle")}
          description={t("circles.heroDesc")}
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("circles.mySpaces")}</Text>

          <View style={styles.spacesRow}>
            <SpaceCard
              badge={
                pendingRequests > 0
                  ? t("circles.pendingBadge", { count: formatDigits(pendingRequests) })
                  : t("circles.noRequestsBadge")
              }
              badgeTone={pendingRequests > 0 ? "green" : "gray"}
              title={t("circles.myRequests")}
              description={t("circles.myRequestsDesc")}
              actionLabel={t("circles.openRequests")}
              onPress={() => go("/circle-requests")}
            />

            <SpaceCard
              badge={
                activeCircles > 0
                  ? t("circles.activeCirclesBadge", { count: formatDigits(activeCircles) })
                  : t("circles.noCirclesBadge")
              }
              badgeTone="gray"
              title={t("circles.myCircles")}
              description={t("circles.myCirclesDesc")}
              actionLabel={t("circles.enterCircles")}
              onPress={() => go("/circles/my-circles")}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("circles.exploreCircles")}</Text>

          <AppInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("circles.searchPlaceholder")}
            icon={<Search size={20} color={THEME.colors.textSecondary} />}
          />

          <AppFilterTabs
            options={statusOptions}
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
                  ? t("circles.emptySearch")
                  : t("circles.emptyCategory")}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.footerNote}>
          <BadgeCheck size={16} color="#C9A24D" />
          <Text style={styles.footerNoteText}>{t("circles.footerTrust")}</Text>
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
