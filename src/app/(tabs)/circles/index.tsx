import { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useResponsive } from "@/hooks/useResponsive";
import { router, useFocusEffect, type Href } from "expo-router";
import { BadgeCheck, PlusCircle, Search, X } from "lucide-react-native";
import { useAuth } from "@/context/AuthContext";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import { THEME } from "@/constants/theme";
import {
  STATUS_FILTERS,
  type StatusFilter,
} from "@/constants/circles";
import { normalizeArabic, toEnglishDigits } from "@/utils/arabic";
import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import AppFilterTabs from "@/shared/ui/AppFilterTabs";
import PortalCard from "@/features/circles/components/PortalCard";
import SpaceCard from "@/features/circles/components/SpaceCard";
import CircleCard from "@/features/circles/components/CircleCard";
import MaqraaGuestGate from "@/features/circles/components/MaqraaGuestGate";

const TAB_BAR_HEIGHT = 64;

export default function CirclesHomeScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { user, isAuthenticated, isTeacher, isAdmin } = useAuth();
  const { t, formatDigits } = useTranslation();
  const {
    circles: allCircles,
    requests,
    refreshCircles,
    getStatus,
    createCircle,
  } = useCircleRequests();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  const canCreateCircle = isTeacher || isAdmin;

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        void refreshCircles();
      }
    }, [isAuthenticated, refreshCircles]),
  );

  if (!isAuthenticated) {
    return <MaqraaGuestGate />;
  }

  const handleCreateCircle = async () => {
    if (!newTitle.trim() || creating) return;
    setCreating(true);
    try {
      const created = await createCircle({
        title: newTitle.trim(),
        category: newCategory.trim() || t("circles.hubTitle"),
        description: newDesc.trim(),
        meetingPlatform: "Google Meet",
      });
      setCreateOpen(false);
      setNewTitle("");
      setNewCategory("");
      setNewDesc("");
      if (created) {
        go(`/joined-circle/${created.id}`);
      }
    } finally {
      setCreating(false);
    }
  };

  const statusOptions = STATUS_FILTERS.map((opt) => ({
    label: t(opt.labelKey),
    value: opt.value,
  }));

  const go = (path: string) => router.push(path as Href);
  const pendingRequests = requests.filter((r) => r.status === "pending").length;
  const activeCircles = allCircles.filter((c) => {
    const isOwned =
      canCreateCircle && (isAdmin || !c.createdBy || c.createdBy === user?.id);
    return isOwned || getStatus(c) === "accepted";
  }).length;
  const needle = normalizeArabic(toEnglishDigits(query));
  const circles = allCircles.filter((circle) => {
    if (!canCreateCircle && circle.isActive === false && getStatus(circle) === "available") {
      return false;
    }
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

        {canCreateCircle ? (
          <AppButton
            title={t("lesson.createCircleBtn")}
            onPress={() => setCreateOpen(true)}
            icon={<PlusCircle size={18} color="#FFFFFF" />}
          />
        ) : null}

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
              title={
                canCreateCircle
                  ? t("circles.incomingRequestsTitle")
                  : t("circles.myRequests")
              }
              description={
                canCreateCircle
                  ? t("circles.incomingRequestsSubtitle")
                  : t("circles.myRequestsDesc")
              }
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
            {circles.map((circle) => {
              const isTeacherOwner =
                isTeacher &&
                (!circle.createdBy || circle.createdBy === user?.id);
              const isManager = isAdmin || isTeacherOwner;
              const badgeStatus = isAdmin
                ? "admin"
                : isTeacherOwner
                  ? "owner"
                  : getStatus(circle);
              return (
                <CircleCard
                  key={circle.id}
                  circle={circle}
                  status={badgeStatus}
                  onPress={() =>
                    go(
                      isManager || getStatus(circle) === "accepted"
                        ? `/joined-circle/${circle.id}`
                        : `/circle-details/${circle.id}`,
                    )
                  }
                />
              );
            })}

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

      <Modal
        visible={createOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {t("lesson.createCircleTitle")}
              </Text>
              <Pressable onPress={() => setCreateOpen(false)} hitSlop={8}>
                <X size={20} color={THEME.colors.textSecondary} />
              </Pressable>
            </View>

            <AppInput
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder={t("lesson.circleTitlePlaceholder")}
            />
            <AppInput
              value={newCategory}
              onChangeText={setNewCategory}
              placeholder={t("lesson.circleCategoryPlaceholder")}
            />
            <AppInput
              value={newDesc}
              onChangeText={setNewDesc}
              placeholder={t("lesson.circleDescPlaceholder")}
            />

            <AppButton
              title={t("lesson.createCircleSubmit")}
              disabled={creating || newTitle.trim().length < 3}
              onPress={() => void handleCreateCircle()}
            />
          </View>
        </View>
      </Modal>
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.lg,
    padding: 18,
    gap: 12,
  },
  modalHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
  },
});
