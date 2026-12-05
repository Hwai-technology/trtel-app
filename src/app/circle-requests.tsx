import { useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, type Href } from "expo-router";

import { THEME } from "@/constants/theme";
import { getCircle, type RequestStatus } from "@/constants/circles";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import AppBar from "@/components/ui/AppBar";
import AppChipTabs from "@/components/ui/AppChipTabs";
import RequestStat from "@/components/circles/RequestStat";
import RequestCard from "@/components/circles/RequestCard";
import { REQUEST_TONES } from "@/components/circles/requestTones";

type Filter = "all" | RequestStatus;

export default function CircleRequestsScreen() {
  const insets = useSafeAreaInsets();
  const { requests } = useCircleRequests();
  const [filter, setFilter] = useState<Filter>("all");

  const go = (path: string) => router.push(path as Href);

  // الأحدث أول
  const sorted = [...requests].sort((a, b) => b.requestedAt - a.requestedAt);

  const count = (status: RequestStatus) =>
    requests.filter((r) => r.status === status).length;

  const visible = sorted.filter((r) => filter === "all" || r.status === filter);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="طلباتي"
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
        {/* الإحصائيات */}
        <View style={styles.statsRow}>
          <RequestStat label="الإجمالي" value={requests.length} color={THEME.colors.text} />
          <RequestStat label="المراجعة" value={count("pending")} color={REQUEST_TONES.pending.color} />
          <RequestStat label="مقبول" value={count("accepted")} color={REQUEST_TONES.accepted.color} />
          <RequestStat label="مرفوض" value={count("rejected")} color={REQUEST_TONES.rejected.color} />
        </View>

        {/* الفلتر */}
        <AppChipTabs
          options={[
            { label: "الكل", value: "all", count: requests.length },
            { label: "قيد المراجعة", value: "pending", count: count("pending") },
            { label: "مقبول", value: "accepted", count: count("accepted") },
            { label: "مرفوض", value: "rejected", count: count("rejected") },
          ]}
          value={filter}
          onChange={(value) => setFilter(value as Filter)}
        />

        {/* الطلبات */}
        <View style={styles.list}>
          {visible.map((request) => {
            const circle = getCircle(request.circleId);
            if (!circle) return null;

            return (
              <RequestCard
                key={request.circleId}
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
                ? "لم ترسل أي طلب انضمام بعد. تصفّح الحلقات وأرسل طلبك."
                : "لا توجد طلبات ضمن هذا التصنيف."}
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