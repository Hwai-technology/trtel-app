import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock,
  Mail,
  Play,
  User,
  UserMinus,
  XCircle,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  REQUEST_STATUS_LABEL_KEYS,
  scheduleRangeLabel,
  type Circle,
  type CircleRequest,
} from "@/constants/circles";
import { useTranslation } from "@/context/SettingsContext";
import { formatGregorianDate } from "@/utils/date";
import AppButton from "@/shared/ui/AppButton";
import { REQUEST_TONES } from "../requestTones";

import { styles } from "./styles";

const GRAY = "#8A8F8C";

function InfoLine({
  icon,
  children,
  rowDirection,
}: {
  icon: ReactNode;
  children: ReactNode;
  rowDirection: "row" | "row-reverse";
}) {
  return (
    <View style={[styles.infoLine, { flexDirection: rowDirection }]}>
      {icon}
      <Text style={styles.infoText}>{children}</Text>
    </View>
  );
}

type RequestCardProps = {
  circle: Circle;
  request: CircleRequest;
  canManage?: boolean;
  busy?: boolean;
  onDetails: () => void;
  onEnter: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onRemove?: () => void;
};

export default function RequestCard({
  circle,
  request,
  canManage = false,
  busy = false,
  onDetails,
  onEnter,
  onApprove,
  onReject,
  onRemove,
}: RequestCardProps) {
  const { t, locale, rowDirection } = useTranslation();
  const tone = REQUEST_TONES[request.status];
  const isPending = request.status === "pending";
  const isAccepted = request.status === "accepted";
  const isRejected = request.status === "rejected";

  return (
    <View style={styles.card}>
      <View style={[styles.header, { flexDirection: rowDirection }]}>
        <Text style={styles.title}>{circle.title}</Text>

        <View
          style={[
            styles.chip,
            { backgroundColor: tone.bg, borderColor: tone.border },
          ]}
        >
          <Text style={[styles.chipText, { color: tone.color }]}>
            {t(REQUEST_STATUS_LABEL_KEYS[request.status])}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.infoList}>
        {canManage && request.userName ? (
          <InfoLine
            icon={<User size={16} color={THEME.colors.primary} />}
            rowDirection={rowDirection}
          >
            {`${t("circles.studentApplicantLabel")}: `}
            <Text style={styles.infoStrong}>{request.userName}</Text>
          </InfoLine>
        ) : (
          <InfoLine
            icon={<User size={16} color={GRAY} />}
            rowDirection={rowDirection}
          >
            {`${circle.teacherRole}: `}
            <Text style={styles.infoStrong}>{circle.teacherName}</Text>
          </InfoLine>
        )}

        {canManage && request.userEmail ? (
          <InfoLine
            icon={<Mail size={15} color={GRAY} />}
            rowDirection={rowDirection}
          >
            {request.userEmail}
          </InfoLine>
        ) : null}

        <InfoLine
          icon={<Clock size={16} color={GRAY} />}
          rowDirection={rowDirection}
        >
          {scheduleRangeLabel(circle)}
        </InfoLine>

        <InfoLine
          icon={<CalendarDays size={16} color={GRAY} />}
          rowDirection={rowDirection}
        >
          {t("circles.requestDate", {
            date: formatGregorianDate(request.requestedAt, locale),
          })}
        </InfoLine>
      </View>

      <View style={styles.divider} />

      {!canManage && isPending && (
        <View style={[styles.message, styles.messagePending]}>
          <CircleAlert size={16} color="#C9A24D" />
          <Text style={styles.messageText}>{t("circles.requestPendingMsg")}</Text>
        </View>
      )}

      {!canManage && isAccepted && (
        <View style={[styles.message, styles.messageAccepted]}>
          <CircleCheck size={16} color={THEME.colors.primary} />
          <Text style={[styles.messageText, { color: THEME.colors.primary }]}>
            {t("circles.requestAcceptedMsg")}
          </Text>
        </View>
      )}

      {isRejected && (
        <View style={[styles.message, styles.messageRejected]}>
          <CircleX size={16} color={REQUEST_TONES.rejected.color} />

          <View style={styles.rejectedTexts}>
            <Text style={styles.rejectedTitle}>
              {t("circles.requestRejectedMsg")}
            </Text>
            {request.rejectionReason ? (
              <Text style={styles.rejectedReason}>
                {t("circles.rejectionReason", { reason: request.rejectionReason })}
              </Text>
            ) : null}
          </View>
        </View>
      )}

      {canManage ? (
        <View style={localStyles.manageWrap}>
          {isPending ? (
            <View style={[localStyles.manageRow, { flexDirection: rowDirection }]}>
              <Pressable
                style={[
                  localStyles.actionBtn,
                  localStyles.approveBtn,
                  busy && localStyles.disabledBtn,
                  { flexDirection: rowDirection },
                ]}
                disabled={busy}
                onPress={onApprove}
              >
                <CheckCircle2 size={16} color="#FFFFFF" />
                <Text style={localStyles.approveText}>
                  {t("circles.approveStudentBtn")}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  localStyles.actionBtn,
                  localStyles.rejectBtn,
                  busy && localStyles.disabledBtn,
                  { flexDirection: rowDirection },
                ]}
                disabled={busy}
                onPress={onReject}
              >
                <XCircle size={16} color="#B3261E" />
                <Text style={localStyles.rejectText}>
                  {t("circles.rejectStudentBtn")}
                </Text>
              </Pressable>
            </View>
          ) : isAccepted ? (
            <View style={[localStyles.manageRow, { flexDirection: rowDirection }]}>
              <Pressable
                style={[
                  localStyles.actionBtn,
                  localStyles.rejectBtn,
                  busy && localStyles.disabledBtn,
                  { flexDirection: rowDirection },
                ]}
                disabled={busy}
                onPress={onRemove}
              >
                <UserMinus size={16} color="#B3261E" />
                <Text style={localStyles.rejectText}>
                  {t("circles.removeStudentBtn")}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  localStyles.actionBtn,
                  localStyles.detailsBtn,
                  { flexDirection: rowDirection },
                ]}
                onPress={onEnter}
              >
                <Text style={localStyles.detailsText}>
                  {t("circles.detailsBtn")}
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={[localStyles.manageRow, { flexDirection: rowDirection }]}>
              <Pressable
                style={[
                  localStyles.actionBtn,
                  localStyles.approveBtn,
                  busy && localStyles.disabledBtn,
                  { flexDirection: rowDirection },
                ]}
                disabled={busy}
                onPress={onApprove}
              >
                <CheckCircle2 size={16} color="#FFFFFF" />
                <Text style={localStyles.approveText}>
                  {t("circles.approveStudentBtn")}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : isAccepted ? (
        <View style={styles.buttonsRow}>
          <View style={styles.mainButton}>
            <AppButton
              title={t("circles.viewAndJoin")}
              size="medium"
              iconPosition="right"
              icon={<Play size={14} color="#FFFFFF" />}
              onPress={onEnter}
            />
          </View>

          <View style={styles.secondaryButton}>
            <AppButton
              title={t("circles.detailsBtn")}
              size="medium"
              variant="secondary-cream"
              onPress={onDetails}
            />
          </View>
        </View>
      ) : (
        <AppButton
          title={t("circles.viewDetailsBtn")}
          size="medium"
          variant="secondary-cream"
          onPress={onDetails}
        />
      )}
    </View>
  );
}

const localStyles = StyleSheet.create({
  manageWrap: {
    gap: 8,
  },
  manageRow: {
    gap: 10,
    alignItems: "center",
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  approveBtn: {
    backgroundColor: THEME.colors.primary,
  },
  approveText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
    color: "#FFFFFF",
  },
  rejectBtn: {
    backgroundColor: "#FCE9E9",
    borderWidth: 1,
    borderColor: "#F3CFCF",
  },
  rejectText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
    color: "#B3261E",
  },
  detailsBtn: {
    backgroundColor: "#F5F3EC",
    borderWidth: 1,
    borderColor: "#E4DFD2",
  },
  detailsText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
    color: THEME.colors.text,
  },
  disabledBtn: {
    opacity: 0.6,
  },
});
