import { Pressable, Text, View } from "react-native";
import {
  LessonStatus,
  QueueEntryStatus,
  READING_TURN_STATUSES,
  type LessonQueueEntryDto,
  type LessonSessionDto,
  type LessonStatsDto,
} from "@/features/live-lessons/contracts";
import { Bell, Check, Pause, Play, SkipForward, Square } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { controlStyles } from "./controls.styles";
import { layoutStyles } from "./styles";

interface TeacherControlsCardProps {
  session: LessonSessionDto;
  stats: LessonStatsDto;
  currentEntry: LessonQueueEntryDto | null;
  busy: boolean;
  onCallNext: () => void;
  onFinishTurn: () => void;
  onRenotify: () => void;
  onSkip: () => void;
  onTogglePause: () => void;
  onEndLesson: () => void;
}

export default function TeacherControlsCard({
  session,
  stats,
  currentEntry,
  busy,
  onCallNext,
  onFinishTurn,
  onRenotify,
  onSkip,
  onTogglePause,
  onEndLesson,
}: TeacherControlsCardProps) {
  const { t, rowDirection, textAlign } = useTranslation();

  const isActive = session.status === LessonStatus.ACTIVE;
  const isPaused = session.status === LessonStatus.PAUSED;
  const canCallNext = isActive && !currentEntry && stats.waitingCount > 0;
  const canSkip = (isActive || isPaused) && Boolean(currentEntry);
  const canRenotify =
    isActive && currentEntry?.status === QueueEntryStatus.NOTIFIED;
  const canStopReading =
    (isActive || isPaused) &&
    Boolean(currentEntry && READING_TURN_STATUSES.includes(currentEntry.status));

  return (
    <View style={layoutStyles.card}>
      <Text style={[layoutStyles.sectionTitle, { textAlign }]}>
        {t("lesson.teacherControlsTitle")}
      </Text>

      <View style={controlStyles.controlsGrid}>
        <Pressable
          style={[
            controlStyles.controlBtn,
            controlStyles.controlPrimary,
            { flexDirection: rowDirection },
            (!canCallNext || busy) && controlStyles.controlDisabled,
          ]}
          disabled={!canCallNext || busy}
          onPress={onCallNext}
        >
          <Play size={16} color="#FFFFFF" />
          <Text style={controlStyles.controlTextLight}>
            {t("lesson.callNextBtn")}
          </Text>
        </Pressable>

        <View style={[controlStyles.controlsRow, { flexDirection: rowDirection }]}>
          {canStopReading ? (
            <Pressable
              style={[
                controlStyles.controlBtn,
                controlStyles.controlSecondary,
                { flexDirection: rowDirection },
                busy && controlStyles.controlDisabled,
              ]}
              disabled={busy}
              onPress={onFinishTurn}
            >
              <Check size={15} color={THEME.colors.primary} />
              <Text style={controlStyles.controlTextPrimary}>
                {t("lesson.stopTurnBtn")}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              style={[
                controlStyles.controlBtn,
                controlStyles.controlSecondary,
                { flexDirection: rowDirection },
                (!canRenotify || busy) && controlStyles.controlDisabled,
              ]}
              disabled={!canRenotify || busy}
              onPress={onRenotify}
            >
              <Bell size={15} color={THEME.colors.primary} />
              <Text style={controlStyles.controlTextPrimary}>
                {t("lesson.renotifyBtn")}
              </Text>
            </Pressable>
          )}

          <Pressable
            style={[
              controlStyles.controlBtn,
              controlStyles.controlWarn,
              { flexDirection: rowDirection },
              (!canSkip || busy) && controlStyles.controlDisabled,
            ]}
            disabled={!canSkip || busy}
            onPress={onSkip}
          >
            <SkipForward size={15} color="#92400E" />
            <Text style={controlStyles.controlTextWarn}>
              {t("lesson.skipBtn")}
            </Text>
          </Pressable>
        </View>

        <View style={[controlStyles.controlsRow, { flexDirection: rowDirection }]}>
          <Pressable
            style={[
              controlStyles.controlBtn,
              controlStyles.controlSecondary,
              { flexDirection: rowDirection },
              busy && controlStyles.controlDisabled,
            ]}
            disabled={busy}
            onPress={onTogglePause}
          >
            {isPaused ? (
              <Play size={15} color={THEME.colors.primary} />
            ) : (
              <Pause size={15} color={THEME.colors.primary} />
            )}
            <Text style={controlStyles.controlTextPrimary}>
              {isPaused ? t("lesson.resumeBtn") : t("lesson.pauseBtn")}
            </Text>
          </Pressable>

          <Pressable
            style={[
              controlStyles.controlBtn,
              controlStyles.controlDanger,
              { flexDirection: rowDirection },
              busy && controlStyles.controlDisabled,
            ]}
            disabled={busy}
            onPress={onEndLesson}
          >
            <Square size={15} color="#B91C1C" />
            <Text style={controlStyles.controlTextDanger}>
              {t("lesson.endLessonBtn")}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
