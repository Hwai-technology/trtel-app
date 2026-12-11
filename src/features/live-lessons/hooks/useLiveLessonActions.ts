import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import {
  ACTIVE_TURN_STATUSES,
  LessonErrorCode,
  LessonStatus,
  QueueEntryStatus,
  type LessonSessionSnapshotDto,
} from "@/features/live-lessons/contracts";

import { useTranslation } from "@/context/SettingsContext";
import {
  endLessonApi,
  pauseLessonApi,
  resumeLessonApi,
} from "../services/lesson-lifecycle.api";
import {
  acceptTurnApi,
  assignNextStudentApi,
  finishTurnApi,
  joinLessonQueueApi,
  leaveLessonQueueApi,
  renotifyStudentApi,
  selectStudentTurnApi,
  skipCurrentStudentApi,
} from "../services/lesson-turn.api";

interface UseLiveLessonActionsParams {
  sessionId: string | undefined;
  token: string | null;
  userId: string | undefined;
  snapshot: LessonSessionSnapshotDto | null;
  applyLocalSnapshot: (next: LessonSessionSnapshotDto) => void;
  setError: (err: string | null) => void;
}

export function useLiveLessonActions({
  sessionId,
  token,
  userId,
  snapshot,
  applyLocalSnapshot,
  setError,
}: UseLiveLessonActionsParams) {
  const { t } = useTranslation();
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const currentEntry = useMemo(
    () =>
      snapshot?.queue.find((q) => ACTIVE_TURN_STATUSES.includes(q.status)) ??
      null,
    [snapshot],
  );

  const myEntry = useMemo(
    () => snapshot?.queue.find((q) => q.studentId === userId) ?? null,
    [snapshot, userId],
  );

  useEffect(() => {
    if (
      currentEntry?.status !== QueueEntryStatus.NOTIFIED ||
      !currentEntry.expiresAt
    ) {
      return;
    }
    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [currentEntry?.expiresAt, currentEntry?.status]);

  const remainingAcceptSeconds = useMemo(() => {
    if (
      !currentEntry?.expiresAt ||
      currentEntry.status !== QueueEntryStatus.NOTIFIED
    ) {
      return 0;
    }
    return Math.max(0, Math.ceil((currentEntry.expiresAt - nowTick) / 1000));
  }, [currentEntry?.expiresAt, currentEntry?.status, nowTick]);

  const runAction = useCallback(
    async (key: string, fn: () => Promise<LessonSessionSnapshotDto>) => {
      if (!token || !sessionId || busyAction) return;
      setBusyAction(key);
      setError(null);
      try {
        applyLocalSnapshot(await fn());
      } catch (err) {
        setError(err instanceof Error ? err.message : LessonErrorCode.SERVER_ERROR);
      } finally {
        setBusyAction(null);
      }
    },
    [applyLocalSnapshot, busyAction, sessionId, setError, token],
  );

  const confirmEndLesson = useCallback(() => {
    Alert.alert(t("lesson.endLessonBtn"), t("lesson.endLessonConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("lesson.endLessonBtn"),
        style: "destructive",
        onPress: () =>
          void runAction("end", () => endLessonApi(token!, sessionId!)),
      },
    ]);
  }, [runAction, sessionId, t, token]);

  return {
    busy: busyAction !== null,
    currentEntry,
    myEntry,
    remainingAcceptSeconds,
    onCallNext: () =>
      void runAction("next", () => assignNextStudentApi(token!, sessionId!)),
    onFinishTurn: () =>
      void runAction("finish", () => finishTurnApi(token!, sessionId!)),
    onRenotify: () =>
      void runAction("renotify", () => renotifyStudentApi(token!, sessionId!)),
    onSkip: () =>
      void runAction("skip", () => skipCurrentStudentApi(token!, sessionId!)),
    onTogglePause: () =>
      void runAction("pauseToggle", () =>
        snapshot?.session.status === LessonStatus.PAUSED
          ? resumeLessonApi(token!, sessionId!)
          : pauseLessonApi(token!, sessionId!),
      ),
    onEndLesson: confirmEndLesson,
    onAcceptTurn: () =>
      void runAction("accept", () => acceptTurnApi(token!, sessionId!)),
    onJoinQueue: () =>
      void runAction("join", () => joinLessonQueueApi(token!, sessionId!)),
    onLeaveQueue: () =>
      void runAction("leave", () => leaveLessonQueueApi(token!, sessionId!)),
    onSelectStudent: (studentId: string) =>
      void runAction(`select-${studentId}`, () =>
        selectStudentTurnApi(token!, sessionId!, studentId),
      ),
  };
}
