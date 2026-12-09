import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import { Search } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { CIRCLES } from "@/constants/circles";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useResponsive } from "@/hooks/useResponsive";
import { normalizeArabic, toArabicDigits } from "@/utils/arabic";
import AppBar from "@/components/ui/AppBar";
import AppInput from "@/components/ui/AppInput";
import AppButton from "@/components/ui/AppButton";
import CircleCard from "@/components/circles/CircleCard";

const TAB_BAR_HEIGHT = 72;

const logo = (
  <Image
    source={require("../../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function MyCirclesScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { getStatus } = useCircleRequests();
  const [query, setQuery] = useState("");

  const needle = normalizeArabic(query.trim());
  const joinedCircles = CIRCLES.filter((c) => {
    if (getStatus(c) !== "accepted") return false;
    if (!needle) return true;
    return normalizeArabic(
      `${c.id} ${c.title} ${c.teacherName} ${c.category}`,
    ).includes(needle);
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="حلقاتي"
        badge={`${toArabicDigits(joinedCircles.length)} حلقة`}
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
          placeholder="ابحث في حلقاتك..."
          icon={<Search size={18} color={THEME.colors.textSecondary} />}
        />

        {joinedCircles.length > 0 ? (
          <View style={styles.list}>
            {joinedCircles.map((circle) => (
              <CircleCard
                key={circle.id}
                circle={circle}
                status="accepted"
                onPress={() =>
                  router.push(`/joined-circle/${circle.id}` as Href)
                }
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>
              {needle ? "لا توجد حلقات مطابقة لبحثك" : "لم تنضم إلى أي حلقة بعد"}
            </Text>
            <Text style={styles.emptySub}>
              استكشف حلقات المقرأة المتاحة وقدّم طلب انضمام للحلقة المناسبة لك.
            </Text>
            <AppButton
              title="استكشاف الحلقات"
              size="medium"
              onPress={() => router.push("/circles/all" as Href)}
            />
          </View>
        )}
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
    gap: THEME.spacing.lg,
  },
  list: {
    gap: THEME.spacing.md,
  },
  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    padding: THEME.spacing.xl,
    alignItems: "center",
    gap: 12,
    marginTop: 12,
  },
  emptyTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "center",
  },
  emptySub: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
});
