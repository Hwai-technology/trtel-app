import { useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, type Href } from "expo-router";

import { THEME } from "@/constants/theme";
import type { RequestStatus } from "@/constants/circles";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import AppBar from "@/shared/ui/AppBar";
import AppChipTabs from "@/shared/ui/AppChipTabs";
import RequestStat from "@/features/circles/components/RequestStat";
import RequestCard from "@/features/circles/components/RequestCard";
import { REQUEST_TONES } from "@/features/circles/components/requestTones";

type Filter = "all" | RequestStatus;

export default function CircleRequestsScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { requests, getCircleById } = useCircleRequests();
  const [filter, setFilter] = useState<Filter>("all");

  const go = (path: string) => router.push(path as Href);

  const sorted = [...requests].sort((a, b) => b.requestedAt - a.requestedAt);

  const count = (status: RequestStatus) =>
    requests.filter((r) => r.status === status).length;

  const visible = sorted.filter((r) => filter === "all" || r.status === filter);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("circles.myRequests")}
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      >
        <View style={styles.statsRow}>
          <RequestStat label={t("circles.statTotal")} value={requests.length} color={THEME.colors.text} />
          <RequestStat label={t("circles.statReview")} value={count("pending")} color={REQUEST_TONES.pending.color} />
          <RequestStat label={t("circles.statAccepted")} value={count("accepted")} color={REQUEST_TONES.accepted.color} />
          <RequestStat label={t("circles.statRejected")} value={count("rejected")} color={REQUEST_TONES.rejected.color} />
        </View>

        <AppChipTabs
          options={[
            { label: t("common.all"), value: "all", count: requests.length },
            { label: t("circles.requestPending"), value: "pending", count: count("pending") },
            { label: t("circles.statAccepted"), value: "accepted", count: count("accepted") },
            { label: t("circles.statRejected"), value: "rejected", count: count("rejected") },
          ]}
          value={filter}
          onChange={(value) => setFilter(value as Filter)}
        />

        <View style={styles.list}>
          {visible.map((request, idx) => {
            const circle = getCircleById(request.circleId);
            if (!circle) return null;

            return (
              <RequestCard
                key={`${request.circleId}-${request.userId ?? idx}`}
                circle={circle}
                request={request}
                onDetails={() => go(`/circle-details/${circle.id}`)}
                onEnter={() => go(`/joined-circle/${circle.id}`)}
              />
            );
          })}

          {visible.length === 0 && (
            <Text style={styles.empty}>
              {requests.length === 0
                ? t("circles.emptyRequests")
                : t("circles.emptyRequestsFilter")}
            </Text>
          )}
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
    gap: 16,
  },
  statsRow: {
    flexDirection: "row-reverse",
    gap: 10,
  },
  list: {
    gap: 14,
  },
  empty: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    lineHeight: 24,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    paddingVertical: 32,
  },
});