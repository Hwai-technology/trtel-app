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
import { router, useFocusEffect, useLocalSearchParams, type Href } from "expo-router";
import {
  ArrowLeftRight,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  GraduationCap,
  Hourglass,
  Radio,
  Sparkle,
  UserCheck,
  UserMinus,
  Users,
  Video,
  X,
  XCircle,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  daysLabel,
  durationLabel,
  getCircle,
  nextMeeting,
  timeRangeShort,
  type CircleRequest,
} from "@/constants/circles";
import { useAuth } from "@/context/AuthContext";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import type { LessonSessionSnapshotDto } from "@/features/live-lessons/contracts";
import {
  fetchActiveLessonForCircleApi,
  startLessonApi,
} from "@/features/live-lessons/services/lesson-lifecycle.api";
import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppTextArea from "@/shared/ui/AppTextArea";
import RouteStub from "@/features/azkar/components/RouteStub";
import DetailsCard from "@/features/circles/components/DetailsCard";
import ReferenceBar from "@/features/circles/components/ReferenceBar";
import MeetingCard from "@/features/circles/components/MeetingCard";
import MiniStat from "@/features/circles/components/MiniStat";

import { styles } from "./styles";

const GRAY = "#8A8F8C";
const ICON_COLOR = "#2F6F5C";
const GOLD = "#C9A24D";

export default function JoinedCircleScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, token, isAdmin, isTeacher } = useAuth();
  const { t, formatDigits, rowDirection, textAlign } = useTranslation();
  const {
    requests,
    loadingCircles,
    refreshCircles,
    getCircleById,
    getStatus,
    updateRequestStatus,
    removeStudentFromCircle,
  } = useCircleRequests();

  const [activeLesson, setActiveLesson] =
    useState<LessonSessionSnapshotDto | null>(null);
  const [startingLesson, setStartingLesson] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<CircleRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [removeTarget, setRemoveTarget] = useState<CircleRequest | null>(null);
  const [removeReason, setRemoveReason] = useState("");
  const [submittingModal, setSubmittingModal] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const circle = getCircleById(id) ?? getCircle(id);
  const canManageAsTeacher =
    Boolean(circle) &&
    (isAdmin || (isTeacher && (!circle?.createdBy || circle.createdBy === user?.id)));

  const circleRequests = circle
    ? requests.filter((r) => r.circleId === circle.id && r.userId !== user?.id)
    : [];
  const pendingApplicants = circleRequests.filter((r) => r.status === "pending");
  const enrolledStudents = circleRequests.filter((r) => r.status === "accepted");

  const loadActiveLesson = useCallback(async () => {
    if (!token || !circle) return;
    try {
      const snap = await fetchActiveLessonForCircleApi(token, circle.id);
      setActiveLesson(snap);
    } catch {
      setActiveLesson(null);
    }
  }, [circle, token]);

  useFocusEffect(
    useCallback(() => {
      void refreshCircles();
      void loadActiveLesson();
    }, [loadActiveLesson, refreshCircles]),
  );

  const handleStartOrOpenLesson = async () => {
    if (!token || !circle || startingLesson) return;
    if (activeLesson) {
      router.push(`/lesson/${activeLesson.session.id}` as Href);
      return;
    }
    setStartingLesson(true);
    try {
      const snap = await startLessonApi(token, circle.id);
      setActiveLesson(snap);
      router.push(`/lesson/${snap.session.id}` as Href);
    } finally {
      setStartingLesson(false);
    }
  };

  const handleApproveApplicant = async (req: CircleRequest) => {
    if (!circle || !req.userId) return;
    setBusyUserId(req.userId);
    setFeedbackMsg(null);
    try {
      await updateRequestStatus(circle.id, "accepted", undefined, req.userId);
    } finally {
      setBusyUserId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!circle || !rejectTarget || submittingModal) return;
    setSubmittingModal(true);
    try {
      await updateRequestStatus(
        circle.id,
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
    if (!circle || !removeTarget?.userId || submittingModal) return;
    if (removeReason.trim().length < 3) return;
    setSubmittingModal(true);
    try {
      const ok = await removeStudentFromCircle(
        circle.id,
        removeTarget.userId,
        removeReason.trim(),
      );
      if (ok) {
        setRemoveTarget(null);
        setRemoveReason("");
        setFeedbackMsg(t("circles.studentRemovedSuccess"));
      }
    } finally {
      setSubmittingModal(false);
    }
  };

  if (!circle) return <RouteStub title={t("circles.circleNotFound")} />;

  if (!canManageAsTeacher && getStatus(circle) !== "accepted") {
    return (
      <RouteStub
        title={t("circles.notJoinedTitle")}
        info={t("circles.notJoinedInfo")}
        links={[
          {
            label: t("circles.viewCircleDetails"),
            href: `/circle-details/${circle.id}`,
          },
        ]}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("circles.circleDetails")}
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../../../../assets/images/trtel_logo (1).png")}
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
            onRefresh={() => {
              void refreshCircles();
              void loadActiveLesson();
            }}
            tintColor={THEME.colors.primary}
            colors={[THEME.colors.primary]}
          />
        }
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 32 },
        ]}
      >
        <DetailsCard>
          <View style={styles.chipsRow}>
            <View style={styles.categoryChip}>
              <BookOpen size={14} color="#8A5A24" />
              <Text style={styles.categoryText}>{circle.category}</Text>
            </View>

            <View style={styles.joinedChip}>
              <BadgeCheck size={14} color={THEME.colors.primary} />
              <Text style={styles.joinedText}>
                {isAdmin
                  ? t("circles.statusAdmin")
                  : canManageAsTeacher
                    ? t("circles.statusOwner")
                    : t("circles.statusAccepted")}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{circle.title}</Text>

          <ReferenceBar label={t("circles.circleIdLabel")} value={circle.id} />
        </DetailsCard>

        {feedbackMsg ? (
          <View style={mgmtStyles.feedbackBanner}>
            <CheckCircle2 size={16} color={THEME.colors.primary} />
            <Text style={[mgmtStyles.feedbackText, { textAlign }]}>
              {feedbackMsg}
            </Text>
          </View>
        ) : null}

        {/* Teacher/Admin: Incoming Pending Student Join Requests */}
        {canManageAsTeacher ? (
          <DetailsCard
            icon={<UserCheck size={18} color={THEME.colors.primary} />}
            title={`${t("circles.incomingRequestsTitle")} (${formatDigits(pendingApplicants.length)})`}
          >
            {pendingApplicants.length === 0 ? (
              <Text style={[mgmtStyles.emptyText, { textAlign }]}>
                {t("circles.noPendingIncoming")}
              </Text>
            ) : (
              <View style={mgmtStyles.list}>
                {pendingApplicants.map((req, idx) => {
                  const isBusy = busyUserId === req.userId;
                  return (
                    <View
                      key={`${req.userId ?? idx}`}
                      style={mgmtStyles.studentCard}
                    >
                      <View style={mgmtStyles.studentHeader}>
                        <Text style={[mgmtStyles.studentName, { textAlign }]}>
                          {req.userName || req.userEmail || "—"}
                        </Text>
                        {req.userEmail ? (
                          <Text style={[mgmtStyles.studentEmail, { textAlign }]}>
                            {req.userEmail}
                          </Text>
                        ) : null}
                      </View>

                      <View
                        style={[
                          mgmtStyles.actionsRow,
                          { flexDirection: rowDirection },
                        ]}
                      >
                        <Pressable
                          style={[
                            mgmtStyles.actionBtn,
                            mgmtStyles.approveBtn,
                            isBusy && mgmtStyles.disabledBtn,
                            { flexDirection: rowDirection },
                          ]}
                          disabled={isBusy}
                          onPress={() => void handleApproveApplicant(req)}
                        >
                          <CheckCircle2 size={15} color="#FFFFFF" />
                          <Text style={mgmtStyles.approveText}>
                            {t("circles.approveStudentBtn")}
                          </Text>
                        </Pressable>

                        <Pressable
                          style={[
                            mgmtStyles.actionBtn,
                            mgmtStyles.dangerBtn,
                            isBusy && mgmtStyles.disabledBtn,
                            { flexDirection: rowDirection },
                          ]}
                          disabled={isBusy}
                          onPress={() => {
                            setRejectTarget(req);
                            setRejectReason("");
                          }}
                        >
                          <XCircle size={15} color="#B3261E" />
                          <Text style={mgmtStyles.dangerText}>
                            {t("circles.rejectStudentBtn")}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </DetailsCard>
        ) : null}

        {/* Teacher/Admin: Enrolled Students List with Remove + Mandatory Reason */}
        {canManageAsTeacher ? (
          <DetailsCard
            icon={<Users size={18} color={ICON_COLOR} />}
            title={`${t("circles.enrolledStudentsTitle")} (${formatDigits(enrolledStudents.length)})`}
          >
            {enrolledStudents.length === 0 ? (
              <Text style={[mgmtStyles.emptyText, { textAlign }]}>
                {t("circles.noEnrolledStudents")}
              </Text>
            ) : (
              <View style={mgmtStyles.list}>
                {enrolledStudents.map((student, idx) => (
                  <View
                    key={`${student.userId ?? idx}`}
                    style={[
                      mgmtStyles.enrolledRow,
                      { flexDirection: rowDirection },
                    ]}
                  >
                    <View style={mgmtStyles.enrolledInfo}>
                      <Text style={[mgmtStyles.studentName, { textAlign }]}>
                        {student.userName || student.userEmail || "—"}
                      </Text>
                      {student.userEmail ? (
                        <Text style={[mgmtStyles.studentEmail, { textAlign }]}>
                          {student.userEmail}
                        </Text>
                      ) : null}
                    </View>

                    <Pressable
                      style={[
                        mgmtStyles.removePill,
                        { flexDirection: rowDirection },
                      ]}
                      onPress={() => {
                        setRemoveTarget(student);
                        setRemoveReason("");
                      }}
                    >
                      <UserMinus size={14} color="#B3261E" />
                      <Text style={mgmtStyles.removePillText}>
                        {t("circles.removeStudentBtn")}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </DetailsCard>
        ) : null}

        <MeetingCard
          platform={circle.meetingPlatform}
          url={activeLesson?.session.meetingUrl || circle.meetingUrl}
          next={nextMeeting(circle)}
        />

        {(canManageAsTeacher || activeLesson) && (
          <DetailsCard
            icon={<Radio size={18} color={THEME.colors.primary} />}
            title={t("lesson.liveLessonTitle")}
          >
            {activeLesson ? (
              <Text style={styles.description}>
                {t("lesson.activeLessonBanner")}
              </Text>
            ) : null}
            <AppButton
              title={
                activeLesson
                  ? canManageAsTeacher
                    ? t("lesson.enterLiveLesson")
                    : t("lesson.activeLessonJoinBtn")
                  : t("lesson.startLiveLesson")
              }
              disabled={startingLesson}
              onPress={() => void handleStartOrOpenLesson()}
              icon={<Video size={17} color="#FFFFFF" />}
            />
          </DetailsCard>
        )}

        <DetailsCard
          icon={<CalendarDays size={18} color={ICON_COLOR} />}
          title={t("circles.holdingSchedule")}
        >
          <View style={styles.grid}>
            <View style={styles.gridRow}>
              <MiniStat
                icon={<CalendarDays size={14} color={GRAY} />}
                label={t("circles.daysLabel")}
                value={daysLabel(circle)}
              />
              <MiniStat
                icon={<Clock size={14} color={GRAY} />}
                label={t("circles.timeLabel")}
                value={timeRangeShort(circle)}
              />
            </View>

            <View style={styles.gridRow}>
              <MiniStat
                icon={<Hourglass size={14} color={GRAY} />}
                label={t("circles.durationLabel")}
                value={durationLabel(circle.durationMinutes)}
              />
              <MiniStat
                icon={<ArrowLeftRight size={14} color={GRAY} />}
                label={t("circles.sessionModeLabel")}
                value={circle.sessionMode}
                valueColor={THEME.colors.primary}
              />
            </View>
          </View>
        </DetailsCard>

        <DetailsCard
          icon={<GraduationCap size={18} color={ICON_COLOR} />}
          title={t("circles.circleTeacher")}
        >
          <View style={styles.teacherBox}>
            <View style={styles.teacherNameRow}>
              <Text style={styles.teacherName}>
                {`${circle.teacherRole} ${circle.teacherName}`}
              </Text>
              <BadgeCheck size={18} color={THEME.colors.primary} />
            </View>

            <Text style={styles.teacherBio}>{circle.teacherBio}</Text>

            <View style={styles.experienceRow}>
              <Award size={14} color={GRAY} />
              <Text style={styles.experienceText}>{circle.teacherExperience}</Text>
            </View>
          </View>
        </DetailsCard>

        <DetailsCard
          icon={<BookOpen size={18} color={ICON_COLOR} />}
          title={t("circles.aboutCircleShort")}
        >
          <Text style={styles.description}>{circle.description}</Text>

          <View style={styles.divider} />

          <View style={styles.tags}>
            {circle.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}

            <View style={styles.tag}>
              <Text style={styles.tagText}>
                {t("circles.maxStudentsTag", {
                  max: formatDigits(circle.maxStudents),
                })}
              </Text>
            </View>
          </View>
        </DetailsCard>

        <View style={styles.verse}>
          <View style={styles.verseRow}>
            <Sparkle size={14} color={GOLD} fill={GOLD} />
            <Text style={styles.verseText}>«وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا»</Text>
            <Sparkle size={14} color={GOLD} fill={GOLD} />
          </View>

          <Text style={styles.verseSource}>{t("home.verseMuzzammilSource")}</Text>
        </View>
      </ScrollView>

      {/* Reject Pending Request Modal */}
      <Modal
        visible={Boolean(rejectTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setRejectTarget(null)}
      >
        <View style={mgmtStyles.modalBackdrop}>
          <View style={mgmtStyles.modalCard}>
            <View
              style={[mgmtStyles.modalHeader, { flexDirection: rowDirection }]}
            >
              <Text style={mgmtStyles.modalTitle}>
                {t("circles.rejectModalTitle")}
              </Text>
              <Pressable onPress={() => setRejectTarget(null)} hitSlop={8}>
                <X size={20} color={THEME.colors.textSecondary} />
              </Pressable>
            </View>

            <Text style={[mgmtStyles.modalDesc, { textAlign }]}>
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

      {/* Remove Enrolled Student Modal (Mandatory Reason + Email Notice) */}
      <Modal
        visible={Boolean(removeTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setRemoveTarget(null)}
      >
        <View style={mgmtStyles.modalBackdrop}>
          <View style={mgmtStyles.modalCard}>
            <View
              style={[mgmtStyles.modalHeader, { flexDirection: rowDirection }]}
            >
              <Text style={[mgmtStyles.modalTitle, { color: "#B3261E" }]}>
                {t("circles.removeStudentModalTitle")}
              </Text>
              <Pressable onPress={() => setRemoveTarget(null)} hitSlop={8}>
                <X size={20} color={THEME.colors.textSecondary} />
              </Pressable>
            </View>

            <Text style={[mgmtStyles.modalDesc, { textAlign }]}>
              {t("circles.removeStudentModalDesc", {
                name: removeTarget?.userName || removeTarget?.userEmail || "",
              })}
            </Text>

            <Text style={[mgmtStyles.modalLabel, { textAlign }]}>
              {t("circles.removeReasonLabel")}
            </Text>

            <AppTextArea
              variant="white"
              minHeight={108}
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

const mgmtStyles = StyleSheet.create({
  feedbackBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#E6F4EE",
    borderWidth: 1,
    borderColor: "#B7DFD1",
  },
  feedbackText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12.5,
    lineHeight: 20,
    color: "#035246",
  },
  emptyText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 21,
    color: THEME.colors.textSecondary,
  },
  list: {
    gap: 10,
  },
  studentCard: {
    backgroundColor: "#FAF9F5",
    borderWidth: 1,
    borderColor: "#EAE6DA",
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  studentHeader: {
    gap: 2,
  },
  studentName: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    lineHeight: 22,
    color: THEME.colors.text,
  },
  studentEmail: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    color: THEME.colors.textSecondary,
  },
  actionsRow: {
    gap: 8,
    alignItems: "center",
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  approveBtn: {
    backgroundColor: THEME.colors.primary,
  },
  approveText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12.5,
    lineHeight: 19,
    color: "#FFFFFF",
  },
  dangerBtn: {
    backgroundColor: "#FCE9E9",
    borderWidth: 1,
    borderColor: "#F3CFCF",
  },
  dangerText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12.5,
    lineHeight: 19,
    color: "#B3261E",
  },
  disabledBtn: {
    opacity: 0.6,
  },
  enrolledRow: {
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FAF9F5",
    borderWidth: 1,
    borderColor: "#EAE6DA",
  },
  enrolledInfo: {
    flex: 1,
    gap: 2,
  },
  removePill: {
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: "#FCE9E9",
    borderWidth: 1,
    borderColor: "#F3CFCF",
  },
  removePillText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11.5,
    lineHeight: 18,
    color: "#B3261E",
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
