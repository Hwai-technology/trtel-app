import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import { Search } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import { normalizeArabic } from "@/utils/arabic";
import AppBar from "@/shared/ui/AppBar";
import AppInput from "@/shared/ui/AppInput";
import AppButton from "@/shared/ui/AppButton";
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

export default function MyCirclesScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { user, isAuthenticated, isTeacher, isAdmin } = useAuth();
  const { t, formatDigits } = useTranslation();
  const { circles, getStatus } = useCircleRequests();
  const [query, setQuery] = useState("");

  if (!isAuthenticated) {
    return <MaqraaGuestGate />;
  }

  const needle = normalizeArabic(query.trim());
  const joinedCircles = circles.filter((c) => {
    const isMyOwned =
      (isTeacher || isAdmin) &&
      (isAdmin || !c.createdBy || c.createdBy === user?.id);
    if (!isMyOwned && getStatus(c) !== "accepted") return false;
    if (!needle) return true;
    return normalizeArabic(
      `${c.id} ${c.title} ${c.teacherName} ${c.category}`,
    ).includes(needle);
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("circles.myCircles")}
        badge={t("circles.circlesCount", { count: formatDigits(joinedCircles.length) })}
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
          placeholder={t("circles.searchMyPlaceholder")}
          icon={<Search size={18} color={THEME.colors.textSecondary} />}
        />

        {joinedCircles.length > 0 ? (
          <View style={styles.list}>
            {joinedCircles.map((circle) => {
              const isTeacherOwner =
                isTeacher &&
                (!circle.createdBy || circle.createdBy === user?.id);
              const badgeStatus = isAdmin
                ? "admin"
                : isTeacherOwner
                  ? "owner"
                  : "accepted";
              return (
                <CircleCard
                  key={circle.id}
                  circle={circle}
                  status={badgeStatus}
                  onPress={() =>
                    router.push(`/joined-circle/${circle.id}` as Href)
                  }
                />
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>
              {needle ? t("circles.emptySearch") : t("circles.notJoinedAny")}
            </Text>
            <Text style={styles.emptySub}>{t("circles.notJoinedHint")}</Text>
            <AppButton
              title={t("circles.exploreBtn")}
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
