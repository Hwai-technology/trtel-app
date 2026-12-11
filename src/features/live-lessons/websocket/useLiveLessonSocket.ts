import { useCallback, useEffect, useRef, useState } from "react";
import {
  ACTIVE_LESSON_STATUSES,
  LESSON_LIMITS,
  LessonErrorCode,
  LessonServerEventType,
  TERMINAL_LESSON_STATUSES,
  type LessonParticipantRole,
  type LessonQueueEntryDto,
  type LessonServerEventEnvelope,
  type LessonSessionSnapshotDto,
} from "@/features/live-lessons/contracts";

import { fetchLessonSnapshotApi } from "../services/lesson-lifecycle.api";
import { reduceLessonEvent } from "./lesson-event.reducer";
import {
  ScopedLessonWsClient,
  type LessonConnectionState,
} from "./lesson-ws-client";

export type { LessonConnectionState };

interface UseLiveLessonSocketParams {
  sessionId: string | undefined;
  token: string | null;
  currentUserId: string | undefined;
  onTurnNotification?: (entry: LessonQueueEntryDto) => void;
}

export function useLiveLessonSocket({
  sessionId,
  token,
  currentUserId,
  onTurnNotification,
}: UseLiveLessonSocketParams) {
  const [snapshot, setSnapshot] = useState<LessonSessionSnapshotDto | null>(null);
  const [participantRole, setParticipantRole] =
    useState<LessonParticipantRole>("student");
  const [connectionState, setConnectionState] =
    useState<LessonConnectionState>("connecting");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clientRef = useRef<ScopedLessonWsClient | null>(null);
  const lastSeqRef = useRef(0);
  const seenEventsRef = useRef<Set<string>>(new Set());
  const mountedRef = useRef(false);
  const notifyRef = useRef(onTurnNotification);
  notifyRef.current = onTurnNotification;

  const disposeClient = useCallback(() => {
    clientRef.current?.dispose();
    clientRef.current = null;
  }, []);

  const refreshSnapshot = useCallback(async () => {
    if (!sessionId || !token) return null;
    try {
      const data = await fetchLessonSnapshotApi(token, sessionId);
      if (!mountedRef.current) return null;
      lastSeqRef.current = Math.max(
        lastSeqRef.current,
        data.snapshot.session.sequence,
      );
      setSnapshot(data.snapshot);
      setParticipantRole(data.participantRole);
      setError(null);
      if (TERMINAL_LESSON_STATUSES.includes(data.snapshot.session.status)) {
        disposeClient();
        setConnectionState("closed");
      }
      return data.snapshot;
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : LessonErrorCode.SERVER_ERROR);
      }
      return null;
    }
  }, [disposeClient, sessionId, token]);

  const handleEvent = useCallback(
    (env: LessonServerEventEnvelope) => {
      if (!mountedRef.current) return;
      if (env.eventId && seenEventsRef.current.has(env.eventId)) return;
      if (env.eventId) {
        seenEventsRef.current.add(env.eventId);
        if (seenEventsRef.current.size > LESSON_LIMITS.WS_MAX_SEEN_EVENT_IDS) {
          const oldest = seenEventsRef.current.values().next().value;
          if (oldest) seenEventsRef.current.delete(oldest);
        }
      }

      if (
        env.event !== LessonServerEventType.SESSION_STATE_SYNC &&
        env.event !== LessonServerEventType.ERROR &&
        env.sequence > 0 &&
        env.sequence < lastSeqRef.current
      ) {
        return;
      }
      if (env.sequence > lastSeqRef.current) lastSeqRef.current = env.sequence;

      if (env.event === LessonServerEventType.ERROR) {
        const code = (env.payload as { code?: string })?.code;
        if (code) setError(code);
        return;
      }
      if (env.event === LessonServerEventType.TURN_NOTIFICATION) {
        const p = env.payload as { entry?: LessonQueueEntryDto; studentId?: string };
        if (p.entry && p.studentId === currentUserId) {
          notifyRef.current?.(p.entry);
        }
      }
      if (env.event === LessonServerEventType.LESSON_COMPLETED) {
        disposeClient();
        setConnectionState("closed");
      }
      setSnapshot((prev) => reduceLessonEvent(prev, env));
    },
    [currentUserId, disposeClient],
  );

  useEffect(() => {
    mountedRef.current = true;
    lastSeqRef.current = 0;
    seenEventsRef.current.clear();

    if (!sessionId || !token) {
      setLoading(false);
      setConnectionState("disconnected");
      return () => {
        mountedRef.current = false;
        disposeClient();
      };
    }

    setLoading(true);
    void refreshSnapshot().then((snap) => {
      if (!mountedRef.current) return;
      setLoading(false);
      if (!snap || !ACTIVE_LESSON_STATUSES.includes(snap.session.status)) return;

      const isStudentParticipant = snap.session.teacherId !== currentUserId;
      const client = new ScopedLessonWsClient(
        sessionId,
        token,
        {
          onStateChange: (state) => {
            if (mountedRef.current) setConnectionState(state);
          },
          onEvent: handleEvent,
          onReconnectCheck: async () => {
            const latest = await refreshSnapshot();
            return Boolean(
              latest && ACTIVE_LESSON_STATUSES.includes(latest.session.status),
            );
          },
        },
        isStudentParticipant,
      );
      clientRef.current = client;
      client.connect();
    });

    return () => {
      mountedRef.current = false;
      disposeClient();
    };
  }, [currentUserId, disposeClient, handleEvent, refreshSnapshot, sessionId, token]);

  const applyLocalSnapshot = useCallback(
    (next: LessonSessionSnapshotDto) => {
      lastSeqRef.current = Math.max(lastSeqRef.current, next.session.sequence);
      setSnapshot(next);
      if (TERMINAL_LESSON_STATUSES.includes(next.session.status)) {
        disposeClient();
        setConnectionState("closed");
      }
    },
    [disposeClient],
  );

  return {
    snapshot,
    participantRole,
    connectionState,
    loading,
    error,
    setError,
    refreshSnapshot,
    applyLocalSnapshot,
  };
}
