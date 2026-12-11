import { useMemo } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import {
  Bell,
  BookOpen,
  ChevronLeft,
  ClipboardList,
  GraduationCap,
  HelpCircle,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react-native";

import AppBar from "@/shared/ui/AppBar";
import { THEME } from "@/constants/theme";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import { styles } from "@/features/admin/pages/admin/styles";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AdminHubScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t, formatDigits } = useTranslation();
  const { circles, requests } = useCircleRequests();

  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === "pending").length,
    [requests],
  );

  const navCards = [
    {
      id: "circles",
      title: t("admin.circlesPage"),
      subtitle: t("admin.circlesSub"),
      href: "/admin/circles",
      icon: BookOpen,
      badge: formatDigits(circles.length),
    },
    {
      id: "students",
      title: t("admin.studentsPage"),
      subtitle: t("admin.studentsSub"),
      href: "/admin/students",
      icon: Users,
    },
    {
      id: "teachers",
      title: t("admin.teachersPage"),
      subtitle: t("admin.teachersSub"),
      href: "/admin/teachers",
      icon: GraduationCap,
    },
    {
      id: "requests",
      title: t("admin.requestsPage"),
      subtitle: t("admin.requestsSub"),
      href: "/admin/requests",
      icon: ClipboardList,
      badge: formatDigits(pendingCount),
    },
    {
      id: "questions",
      title: t("knowledge.adminQuestionsPage"),
      subtitle: t("knowledge.adminQuestionsSub"),
      href: "/admin/questions",
      icon: HelpCircle,
    },
    {
      id: "reminders",
      title: t("knowledge.adminRemindersPage"),
      subtitle: t("knowledge.adminRemindersSub"),
      href: "/admin/reminders",
      icon: Bell,
    },
    {
      id: "version",
      title: t("admin.versionPage"),
      subtitle: t("admin.versionSub"),
      href: "/admin/version",
      icon: RefreshCw,
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("admin.hubTitle")}
        subtitle={t("admin.hubSubtitle")}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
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
              <Text style={styles.adminBadgeText}>{t("auth.roleAdmin")}</Text>
            </View>
          </View>
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>{formatDigits(circles.length)}</Text>
              <Text style={styles.kpiLabel}>{t("admin.circlesPage")}</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>{formatDigits(pendingCount)}</Text>
              <Text style={styles.kpiLabel}>{t("admin.requestsPage")}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          {navCards.map((item) => {
            const Icon = item.icon;
            return (
              <Pressable
                key={item.id}
                style={[
                  styles.card,
                  {
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    justifyContent: "space-between",
                  },
                ]}
                onPress={() => router.push(item.href as Href)}
              >
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      backgroundColor: "#E3F2ED",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={20} color={THEME.colors.primary} />
                  </View>
                  <View style={{ flex: 1, alignItems: "flex-end", gap: 2 }}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardSub}>{item.subtitle}</Text>
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  {item.badge ? (
                    <View
                      style={{
                        backgroundColor: "#E3F2ED",
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 99,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: THEME.typography.fontFamily.bold,
                          fontSize: 11,
                          color: THEME.colors.primary,
                        }}
                      >
                        {item.badge}
                      </Text>
                    </View>
                  ) : null}
                  <ChevronLeft size={18} color={THEME.colors.textSecondary} />
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
