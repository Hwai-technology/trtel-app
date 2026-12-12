import { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useFocusEffect, type Href } from "expo-router";
import { X } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import type { CircleRequest, RequestStatus } from "@/constants/circles";
import { useAuth } from "@/context/AuthContext";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppChipTabs from "@/shared/ui/AppChipTabs";
import AppTextArea from "@/shared/ui/AppTextArea";
import RequestStat from "@/features/circles/components/RequestStat";
import RequestCard from "@/features/circles/components/RequestCard";
import { REQUEST_TONES } from "@/features/circles/components/requestTones";

type Filter = "all" | RequestStatus;

export default function CircleRequestsScreen() {
  const insets = useSafeAreaInsets();
  const { user, isTeacher, isAdmin } = useAuth();
  const { t, rowDirection, textAlign } = useTranslation();
  const {
    requests,
    loadingCircles,
    refreshCircles,
    getCircleById,
    updateRequestStatus,
    removeStudentFromCircle,
  } = useCircleRequests();

  const [filter, setFilter] = useState<Filter>("all");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<CircleRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [removeTarget, setRemoveTarget] = useState<CircleRequest | null>(null);
  const [removeReason, setRemoveReason] = useState("");
  const [submittingModal, setSubmittingModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void refreshCircles();
    }, [refreshCircles]),
  );

  const go = (path: string) => router.push(path as Href);
  const isManagerRole = isTeacher || isAdmin;

  const sorted = [...requests].sort((a, b) => b.requestedAt - a.requestedAt);
  const count = (status: RequestStatus) =>
    requests.filter((r) => r.status === status).length;
  const visible = sorted.filter((r) => filter === "all" || r.status === filter);

  const handleApprove = async (request: CircleRequest) => {
    const key = `${request.circleId}:${request.userId ?? ""}`;
    setBusyKey(key);
    try {
      await updateRequestStatus(
        request.circleId,
        "accepted",
        undefined,
        request.userId,
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget || submittingModal) return;
    setSubmittingModal(true);
    try {
      await updateRequestStatus(
        rejectTarget.circleId,
        "rejected",
        rejectReason.trim() || t("circles.defaultRejectReason"),
        rejectTarget.userId,
      );
      setRejectTarget(null);
      setRejectReason("");
    } finally {
      setSubmittingModal(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget || !removeTarget.userId || submittingModal) return;
    if (removeReason.trim().length < 3) return;
    setSubmittingModal(true);
    try {
      const ok = await removeStudentFromCircle(
        removeTarget.circleId,
        removeTarget.userId,
        removeReason.trim(),
      );
      if (ok) {
        setRemoveTarget(null);
        setRemoveReason("");
      }
    } finally {
      setSubmittingModal(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={
          isManagerRole
            ? t("circles.incomingRequestsTitle")
            : t("circles.myRequests")
        }
        subtitle={
          isManagerRole ? t("circles.incomingRequestsSubtitle") : undefined
        }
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
        refreshControl={
          <RefreshControl
            refreshing={loadingCircles}
            onRefresh={() => void refreshCircles()}
            tintColor={THEME.colors.primary}
            colors={[THEME.colors.primary]}
          />
        }
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View style={styles.statsRow}>
          <RequestStat
            label={t("circles.statTotal")}
            value={requests.length}
            color={THEME.colors.text}
          />
          <RequestStat
            label={t("circles.statReview")}
            value={count("pending")}
            color={REQUEST_TONES.pending.color}
          />
          <RequestStat
            label={t("circles.statAccepted")}
            value={count("accepted")}
            color={REQUEST_TONES.accepted.color}
          />
          <RequestStat
            label={t("circles.statRejected")}
            value={count("rejected")}
            color={REQUEST_TONES.rejected.color}
          />
        </View>

        <AppChipTabs
          options={[
            { label: t("common.all"), value: "all", count: requests.length },
            {
              label: t("circles.requestPending"),
              value: "pending",
              count: count("pending"),
            },
            {
              label: t("circles.statAccepted"),
              value: "accepted",
              count: count("accepted"),
            },
            {
              label: t("circles.statRejected"),
              value: "rejected",
              count: count("rejected"),
            },
          ]}
          value={filter}
          onChange={(value) => setFilter(value as Filter)}
        />

        <View style={styles.list}>
          {visible.map((request, idx) => {
            const circle = getCircleById(request.circleId);
            if (!circle) return null;

            const canManageThis =
              (isAdmin ||
                (isTeacher &&
                  (!circle.createdBy || circle.createdBy === user?.id))) &&
              request.userId !== user?.id;
            const key = `${request.circleId}:${request.userId ?? idx}`;

            return (
              <RequestCard
                key={key}
                circle={circle}
                request={request}
                canManage={canManageThis}
                busy={busyKey === `${request.circleId}:${request.userId ?? ""}`}
                onDetails={() => go(`/circle-details/${circle.id}`)}
                onEnter={() => go(`/joined-circle/${circle.id}`)}
                onApprove={() => void handleApprove(request)}
                onReject={() => {
                  setRejectTarget(request);
                  setRejectReason("");
                }}
                onRemove={() => {
                  setRemoveTarget(request);
                  setRemoveReason("");
                }}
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

      {/* Reject Request Modal */}
      <Modal
        visible={Boolean(rejectTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setRejectTarget(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={[styles.modalHeader, { flexDirection: rowDirection }]}>
              <Text style={styles.modalTitle}>
                {t("circles.rejectModalTitle")}
              </Text>
              <Pressable onPress={() => setRejectTarget(null)} hitSlop={8}>
                <X size={20} color={THEME.colors.textSecondary} />
              </Pressable>
            </View>

            <Text style={[styles.modalDesc, { textAlign }]}>
              {t("circles.rejectModalHint")}
            </Text>

            <AppTextArea
              variant="white"
              minHeight={96}
              value={rejectReason}
              onChangeText={setRejectReason}
              placeholder={t("circles.rejectReasonPlaceholder")}
            />

            <AppButton
              title={t("circles.confirmRejectBtn")}
              loading={submittingModal}
              onPress={() => void handleConfirmReject()}
            />
          </View>
        </View>
      </Modal>

      {/* Remove Enrolled Student Modal (Mandatory Reason) */}
      <Modal
        visible={Boolean(removeTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setRemoveTarget(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={[styles.modalHeader, { flexDirection: rowDirection }]}>
              <Text style={[styles.modalTitle, { color: "#B3261E" }]}>
                {t("circles.removeStudentModalTitle")}
              </Text>
              <Pressable onPress={() => setRemoveTarget(null)} hitSlop={8}>
                <X size={20} color={THEME.colors.textSecondary} />
              </Pressable>
            </View>

            <Text style={[styles.modalDesc, { textAlign }]}>
              {t("circles.removeStudentModalDesc", {
                name: removeTarget?.userName || removeTarget?.userEmail || "",
              })}
            </Text>

            <Text style={[styles.modalLabel, { textAlign }]}>
              {t("circles.removeReasonLabel")}
            </Text>

            <AppTextArea
              variant="white"
              minHeight={104}
              value={removeReason}
              onChangeText={setRemoveReason}
              placeholder={t("circles.removeReasonPlaceholder")}
            />

            <AppButton
              title={t("circles.confirmRemoveBtn")}
              loading={submittingModal}
              disabled={removeReason.trim().length < 3 || submittingModal}
              onPress={() => void handleConfirmRemove()}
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
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    lineHeight: 24,
    color: THEME.colors.text,
  },
  modalDesc: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 21,
    color: THEME.colors.textSecondary,
  },
  modalLabel: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
    color: THEME.colors.text,
  },
});
