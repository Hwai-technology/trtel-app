import { Text, View } from "react-native";
import {
  QueueEntryStatus,
  READING_TURN_STATUSES,
  type LessonQueueEntryDto,
} from "@/features/live-lessons/contracts";
import { Bell, Check, CheckCircle2, LogIn, LogOut } from "lucide-react-native";

import AppButton from "@/shared/ui/AppButton";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { controlStyles } from "./controls.styles";
import { layoutStyles } from "./styles";

interface StudentTurnPanelProps {
  myEntry: LessonQueueEntryDto | null;
  remainingAcceptSeconds: number;
  busy: boolean;
  onAcceptTurn: () => void;
  onFinishReading: () => void;
  onJoinQueue: () => void;
  onLeaveQueue: () => void;
}

export default function StudentTurnPanel({
  myEntry,
  remainingAcceptSeconds,
  busy,
  onAcceptTurn,
  onFinishReading,
  onJoinQueue,
  onLeaveQueue,
}: StudentTurnPanelProps) {
  const { t, formatDigits, rowDirection, textAlign } = useTranslation();

  const isNotified = myEntry?.status === QueueEntryStatus.NOTIFIED;
  const isReading = Boolean(
    myEntry && READING_TURN_STATUSES.includes(myEntry.status),
  );

  return (
    <>
      {isNotified ? (
        <View style={controlStyles.yourTurnCard}>
          <View style={[layoutStyles.rowCenter, { flexDirection: rowDirection }]}>
            <Bell size={22} color="#D97706" />
            <Text style={controlStyles.yourTurnTitle}>
              {t("lesson.yourTurnTitle")}
            </Text>
          </View>
          <Text style={[controlStyles.yourTurnBody, { textAlign }]}>
            {t("lesson.yourTurnBody")}
          </Text>
          {remainingAcceptSeconds > 0 ? (
            <Text style={[controlStyles.spotlightMeta, { textAlign }]}>
              {t("lesson.waitingForAcceptance", {
                sec: formatDigits(remainingAcceptSeconds),
              })}
            </Text>
          ) : null}
          <AppButton
            title={t("lesson.acceptTurnBtn")}
            disabled={busy}
            onPress={onAcceptTurn}
            icon={<CheckCircle2 size={18} color="#FFFFFF" />}
          />
        </View>
      ) : null}

      {isReading ? (
        <View style={controlStyles.readingCard}>
          <Text style={[controlStyles.readingTitle, { textAlign }]}>
            {t("lesson.readingModeTitle")}
          </Text>
          <Text style={[controlStyles.readingHint, { textAlign }]}>
            {t("lesson.readingModeHint")}
          </Text>
          <AppButton
            title={t("lesson.finishReadingBtn")}
            disabled={busy}
            onPress={onFinishReading}
            icon={<Check size={18} color="#FFFFFF" />}
          />
        </View>
      ) : null}

      <View style={layoutStyles.card}>
        <View style={[layoutStyles.rowBetween, { flexDirection: rowDirection }]}>
          <Text style={layoutStyles.sectionTitle}>
            {t("lesson.yourPositionLabel")}
          </Text>
          <Text style={controlStyles.statValue}>
            {myEntry && myEntry.status !== QueueEntryStatus.LEFT
              ? t("lesson.positionBadge", {
                  pos: formatDigits(myEntry.queuePosition),
                })
              : "—"}
          </Text>
        </View>

        {!myEntry || myEntry.status === QueueEntryStatus.LEFT ? (
          <AppButton
            title={t("lesson.joinQueueBtn")}
            disabled={busy}
            onPress={onJoinQueue}
            icon={<LogIn size={16} color="#FFFFFF" />}
          />
        ) : myEntry.status === QueueEntryStatus.WAITING ? (
          <AppButton
            title={t("lesson.leaveQueueBtn")}
            variant="secondary-white"
            disabled={busy}
            onPress={onLeaveQueue}
            icon={<LogOut size={16} color={THEME.colors.text} />}
          />
        ) : null}
      </View>
    </>
  );
}
