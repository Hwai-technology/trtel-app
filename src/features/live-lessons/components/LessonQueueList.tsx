import { Pressable, Text, View } from "react-native";
import {
  ACTIVE_TURN_STATUSES,
  LessonStatus,
  QueueEntryStatus,
  type LessonQueueEntryDto,
  type LessonSessionDto,
} from "@/features/live-lessons/contracts";
import { Users } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { controlStyles } from "./controls.styles";
import { layoutStyles } from "./styles";

interface LessonQueueListProps {
  session: LessonSessionDto;
  queue: LessonQueueEntryDto[];
  isTeacher: boolean;
  hasActiveTurn: boolean;
  busy: boolean;
  onSelectStudent: (studentId: string) => void;
}

export default function LessonQueueList({
  session,
  queue,
  isTeacher,
  hasActiveTurn,
  busy,
  onSelectStudent,
}: LessonQueueListProps) {
  const { t, formatDigits, rowDirection, textAlign } = useTranslation();
  const isActive = session.status === LessonStatus.ACTIVE;

  return (
    <View style={layoutStyles.card}>
      <View style={[layoutStyles.rowBetween, { flexDirection: rowDirection }]}>
        <View style={[layoutStyles.rowCenter, { flexDirection: rowDirection }]}>
          <Users size={16} color={THEME.colors.primary} />
          <Text style={layoutStyles.sectionTitle}>
            {t("lesson.queueOrderTitle")}
          </Text>
        </View>
        <Text style={layoutStyles.mutedText}>{formatDigits(queue.length)}</Text>
      </View>

      {queue.length === 0 ? (
        <Text style={[layoutStyles.mutedText, { textAlign }]}>
          {t("lesson.emptyQueue")}
        </Text>
      ) : (
        queue.map((entry) => {
          const isHighlighted = ACTIVE_TURN_STATUSES.includes(entry.status);
          const canSelect =
            isTeacher &&
            isActive &&
            !hasActiveTurn &&
            entry.status === QueueEntryStatus.WAITING;

          return (
            <View
              key={entry.id}
              style={[
                controlStyles.queueItem,
                isHighlighted && controlStyles.queueItemActive,
                { flexDirection: rowDirection },
              ]}
            >
              <View
                style={[
                  layoutStyles.rowCenter,
                  { flexDirection: rowDirection, flex: 1 },
                ]}
              >
                <View style={controlStyles.queuePosBadge}>
                  <Text style={controlStyles.queuePosText}>
                    {t("lesson.positionBadge", {
                      pos: formatDigits(entry.queuePosition),
                    })}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[controlStyles.queueName, { textAlign }]}>
                    {entry.studentName}
                  </Text>
                </View>
              </View>

              <View
                style={[layoutStyles.rowCenter, { flexDirection: rowDirection }]}
              >
                <View style={controlStyles.statusPill}>
                  <Text style={controlStyles.statusPillText}>
                    {t(`lesson.queueStatus.${entry.status}` as TranslationKey)}
                  </Text>
                </View>

                {canSelect ? (
                  <Pressable
                    style={controlStyles.smallAssignBtn}
                    disabled={busy}
                    onPress={() => onSelectStudent(entry.studentId)}
                  >
                    <Text style={controlStyles.smallAssignText}>
                      {t("lesson.selectStudentBtn")}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}
