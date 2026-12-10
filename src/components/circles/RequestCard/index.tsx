import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  CalendarDays,
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock,
  Play,
  User,
} from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import {
  REQUEST_STATUS_LABEL_KEYS,
  scheduleRangeLabel,
  type Circle,
  type CircleRequest,
} from "../../../constants/circles";
import { useTranslation } from "../../../context/SettingsContext";
import { formatGregorianDate } from "../../../utils/date";
import AppButton from "../../ui/AppButton";
import { REQUEST_TONES } from "../requestTones";

import { styles } from "./styles";

const GRAY = "#8A8F8C";

// سطر معلومات: أيقونة عاليمين ونص
function InfoLine({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.infoLine}>
      {icon}
      <Text style={styles.infoText}>{children}</Text>
    </View>
  );
}

type RequestCardProps = {
  circle: Circle;
  request: CircleRequest;
  onDetails: () => void; // تفاصيل الحلقة
  onEnter: () => void; // دخول الحلقة (للمقبول)
};

export default function RequestCard({ circle, request, onDetails, onEnter }: RequestCardProps) {
  const { t, locale } = useTranslation();
  const tone = REQUEST_TONES[request.status];
  const isPending = request.status === "pending";
  const isAccepted = request.status === "accepted";
  const isRejected = request.status === "rejected";

  return (
    <View style={styles.card}>
      {/* الهيدر */}
      <View style={styles.header}>
        <Text style={styles.title}>{circle.title}</Text>

        <View style={[styles.chip, { backgroundColor: tone.bg, borderColor: tone.border }]}>
          <Text style={[styles.chipText, { color: tone.color }]}>
            {t(REQUEST_STATUS_LABEL_KEYS[request.status])}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.infoList}>
        <InfoLine icon={<User size={16} color={GRAY} />}>
          {`${circle.teacherRole}: `}
          <Text style={styles.infoStrong}>{circle.teacherName}</Text>
        </InfoLine>

        <InfoLine icon={<Clock size={16} color={GRAY} />}>
          {scheduleRangeLabel(circle)}
        </InfoLine>

        <InfoLine icon={<CalendarDays size={16} color={GRAY} />}>
          {t("circles.requestDate", { date: formatGregorianDate(request.requestedAt, locale) })}
        </InfoLine>
      </View>

      <View style={styles.divider} />

      {isPending && (
        <View style={[styles.message, styles.messagePending]}>
          <CircleAlert size={16} color="#C9A24D" />
          <Text style={styles.messageText}>{t("circles.requestPendingMsg")}</Text>
        </View>
      )}

      {isAccepted && (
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
            <Text style={styles.rejectedTitle}>{t("circles.requestRejectedMsg")}</Text>
            {request.rejectionReason ? (
              <Text style={styles.rejectedReason}>
                {t("circles.rejectionReason", { reason: request.rejectionReason })}
              </Text>
            ) : null}
          </View>
        </View>
      )}

      {isAccepted ? (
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
