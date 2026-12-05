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

import { THEME } from "../../constants/theme";
import {
  REQUEST_STATUS_LABELS,
  scheduleRangeLabel,
  type Circle,
  type CircleRequest,
} from "../../constants/circles";
import { formatGregorianDate } from "../../utils/date";
import AppButton from "../ui/AppButton";
import { REQUEST_TONES } from "./requestTones";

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
            {REQUEST_STATUS_LABELS[request.status]}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* المعلومات */}
      <View style={styles.infoList}>
        <InfoLine icon={<User size={16} color={GRAY} />}>
          {`${circle.teacherRole}: `}
          <Text style={styles.infoStrong}>{circle.teacherName}</Text>
        </InfoLine>

        <InfoLine icon={<Clock size={16} color={GRAY} />}>
          {scheduleRangeLabel(circle)}
        </InfoLine>

        <InfoLine icon={<CalendarDays size={16} color={GRAY} />}>
          {`تاريخ الطلب: ${formatGregorianDate(request.requestedAt)}`}
        </InfoLine>
      </View>

      <View style={styles.divider} />

      {/* رسالة الحالة */}
      {isPending && (
        <View style={[styles.message, styles.messagePending]}>
          <CircleAlert size={16} color="#C9A24D" />
          <Text style={styles.messageText}>بانتظار مراجعة المعلّم لطلبك.</Text>
        </View>
      )}

      {isAccepted && (
        <View style={[styles.message, styles.messageAccepted]}>
          <CircleCheck size={16} color={THEME.colors.primary} />
          <Text style={[styles.messageText, { color: THEME.colors.primary }]}>
            تم قبول طلب انضمامك إلى الحلقة، يمكنك الآن الوصول إلى الجلسات المباشرة.
          </Text>
        </View>
      )}

      {isRejected && (
        <View style={[styles.message, styles.messageRejected]}>
          <CircleX size={16} color={REQUEST_TONES.rejected.color} />

          <View style={styles.rejectedTexts}>
            <Text style={styles.rejectedTitle}>لم تتم الموافقة على طلب انضمامك.</Text>
            {request.rejectionReason ? (
              <Text style={styles.rejectedReason}>
                {`سبب الرفض: ${request.rejectionReason}`}
              </Text>
            ) : null}
          </View>
        </View>
      )}

      {/* الأزرار */}
      {isAccepted ? (
        <View style={styles.buttonsRow}>
          <View style={styles.mainButton}>
            <AppButton
              title="عرض الحلقة والانضمام"
              size="medium"
              iconPosition="right"
              icon={<Play size={14} color="#FFFFFF" />}
              onPress={onEnter}
            />
          </View>

          <View style={styles.secondaryButton}>
            <AppButton
              title="التفاصيل"
              size="medium"
              variant="secondary-cream"
              onPress={onDetails}
            />
          </View>
        </View>
      ) : (
        <AppButton
          title="عرض التفاصيل"
          size="medium"
          variant="secondary-cream"
          onPress={onDetails}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  title: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    lineHeight: 26,
    color: THEME.colors.primary,
    textAlign: "right",
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
  },
  divider: {
    height: 1,
    backgroundColor: "#EFECE3",
  },
  infoList: {
    gap: 8,
  },
  infoLine: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  infoStrong: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.text,
  },

  message: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  messagePending: {
    backgroundColor: "#F3F1E8",
    borderColor: "#ECE9DF",
  },
  messageAccepted: {
    backgroundColor: "#E8F3EE",
    borderColor: "#CFE6DC",
  },
  messageRejected: {
    backgroundColor: "#FCEEEE",
    borderColor: "#F3D2D2",
  },
  messageText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 20,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  rejectedTexts: {
    flex: 1,
    gap: 2,
  },
  rejectedTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: REQUEST_TONES.rejected.color,
    textAlign: "right",
  },
  rejectedReason: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 20,
    color: "#C0504A",
    textAlign: "right",
  },

  buttonsRow: {
    flexDirection: "row-reverse",
    gap: 10,
  },
  mainButton: {
    flex: 1,
  },
  secondaryButton: {
    width: 84,
  },
});