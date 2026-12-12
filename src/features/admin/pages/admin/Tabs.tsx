import { Pressable, Text, View } from "react-native";
import { router, type Href } from "expo-router";
import {
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  XCircle,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  CIRCLES,
  REQUEST_STATUS_LABEL_KEYS,
  type Circle,
  type CircleRequest,
  type RequestStatus,
} from "@/constants/circles";
import { useTranslation } from "@/context/SettingsContext";

import type { TeacherSummary } from "./helpers";
import { styles } from "./styles";

export function TeachersTab({
  teachers,
  isCircleActive,
}: {
  teachers: TeacherSummary[];
  isCircleActive: (c: Circle) => boolean;
}) {
  const { t, formatDigits } = useTranslation();
  return (
    <View style={styles.list}>
      {teachers.map((teacher) => (
        <View key={teacher.name} style={styles.card}>
          <View style={styles.teacherHeader}>
            <View style={styles.teacherAvatar}>
              <GraduationCap size={20} color={THEME.colors.primary} />
            </View>
            <View style={styles.teacherInfo}>
              <Text style={styles.teacherName}>{teacher.name}</Text>
              <Text style={styles.teacherRole}>{teacher.role}</Text>
            </View>
            <View style={styles.teacherCountChip}>
              <Text style={styles.teacherCountText}>
                {t("admin.teacherCirclesCount", {
                  count: formatDigits(teacher.circles.length),
                })}
              </Text>
            </View>
          </View>

          <View style={styles.teacherStatsRow}>
            <View style={styles.teacherStat}>
              <Text style={styles.teacherStatVal}>
                {formatDigits(teacher.activeCount)}
              </Text>
              <Text style={styles.teacherStatLbl}>{t("admin.teacherActive")}</Text>
            </View>
            <View style={styles.teacherStat}>
              <Text style={styles.teacherStatVal}>
                {formatDigits(teacher.circles.length - teacher.activeCount)}
              </Text>
              <Text style={styles.teacherStatLbl}>{t("admin.teacherPaused")}</Text>
            </View>
            <View style={styles.teacherStat}>
              <Text style={styles.teacherStatVal}>
                {`${formatDigits(teacher.totalStudents)}/${formatDigits(teacher.totalCapacity)}`}
              </Text>
              <Text style={styles.teacherStatLbl}>{t("admin.teacherStudents")}</Text>
            </View>
          </View>

          <View style={styles.teacherCirclesList}>
            {teacher.circles.map((c) => {
              const active = isCircleActive(c);
              return (
                <Pressable
                  key={c.id}
                  style={styles.teacherCircleRow}
                  onPress={() => router.push(`/circle-details/${c.id}` as Href)}
                >
                  <Text style={styles.teacherCircleTitle} numberOfLines={1}>
                    {c.title}
                  </Text>
                  <Text
                    style={[
                      styles.teacherCircleState,
                      { color: active ? THEME.colors.primary : "#9B2C2C" },
                    ]}
                  >
                    {`${formatDigits(c.enrolledStudents ?? 0)}/${formatDigits(c.maxStudents)} · ${active ? t("admin.filterActive") : t("admin.filterPaused")}`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      {teachers.length === 0 ? (
        <Text style={styles.emptyText}>{t("admin.emptyTeachers")}</Text>
      ) : null}
    </View>
  );
}

export function RequestsTab({
  requests,
  onUpdateStatus,
}: {
  requests: CircleRequest[];
  onUpdateStatus: (
    circleId: string,
    status: RequestStatus,
    reason?: string,
    userId?: string,
  ) => void;
}) {
  const { t, formatDigits } = useTranslation();
  return (
    <View style={styles.list}>
      {requests.map((req) => {
        const circle = CIRCLES.find((c) => c.id === req.circleId);
        if (!circle) return null;

        const isPending = req.status === "pending";
        const isAccepted = req.status === "accepted";

        return (
          <View key={req.circleId} style={styles.card}>
            <View style={styles.cardTopRow}>
              <View
                style={[
                  styles.statusPill,
                  isAccepted
                    ? styles.statusActive
                    : isPending
                      ? styles.statusPending
                      : styles.statusPaused,
                ]}
              >
                <Text
                  style={[
                    styles.statusPillText,
                    {
                      color: isAccepted
                        ? THEME.colors.primary
                        : isPending
                          ? "#6D592F"
                          : "#9B2C2C",
                    },
                  ]}
                >
                  {t(REQUEST_STATUS_LABEL_KEYS[req.status])}
                </Text>
              </View>
              <Text style={styles.circleId}>{`ID: ${circle.id}`}</Text>
            </View>

            <Text style={styles.circleTitle}>{circle.title}</Text>
            <Text style={styles.metaText}>
              {`${circle.teacherRole}: ${circle.teacherName} · ${t("admin.studentsFraction", { enrolled: formatDigits(circle.enrolledStudents ?? 0), max: formatDigits(circle.maxStudents) })}`}
            </Text>

            <View style={styles.actionsRow}>
              <Pressable
                style={[
                  styles.toggleBtn,
                  styles.activateBtn,
                  isAccepted && styles.disabledBtn,
                ]}
                disabled={isAccepted}
                onPress={() => onUpdateStatus(req.circleId, "accepted", undefined, req.userId)}
              >
                <CheckCircle2 size={15} color={THEME.colors.primary} />
                <Text
                  style={[styles.toggleBtnText, { color: THEME.colors.primary }]}
                >
                  {t("admin.approveRequest")}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.toggleBtn,
                  styles.pauseBtn,
                  req.status === "rejected" && styles.disabledBtn,
                ]}
                disabled={req.status === "rejected"}
                onPress={() =>
                  onUpdateStatus(
                    req.circleId,
                    "rejected",
                    t("admin.rejectedByAdminReason"),
                    req.userId,
                  )
                }
              >
                <XCircle size={15} color="#9B2C2C" />
                <Text style={[styles.toggleBtnText, { color: "#9B2C2C" }]}>
                  {t("admin.rejectRequest")}
                </Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      {requests.length === 0 ? (
        <View style={styles.emptyBox}>
          <ClipboardList size={28} color={THEME.colors.textSecondary} />
          <Text style={styles.emptyText}>{t("admin.emptyAdminRequests")}</Text>
        </View>
      ) : null}
    </View>
  );
}
