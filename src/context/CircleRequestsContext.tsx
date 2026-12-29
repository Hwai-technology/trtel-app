import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Alert } from "react-native";

import type {
  Circle,
  CircleRequest,
  CircleStatus,
  RequestStatus,
} from "@/interfaces/circles/circle.interface";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import { CirclesRealtimeClient } from "@/features/circles/realtime/circles-ws.client";
import {
  CircleEventType,
  type CircleCatalogEventPayload,
  type CircleEventEnvelope,
  type CircleRequestEventPayload,
} from "@/features/circles/realtime/circles.events";
import {
  cancelCircleRequestApi,
  createCircleApi,
  fetchCircleRequestsApi,
  fetchCirclesApi,
  removeStudentFromCircleApi,
  submitCircleRequestApi,
  updateCircleApi,
  updateCircleRequestStatusApi,
} from "@/services/api/circlesApi";
import { isJwtExpired } from "@/utils/jwt";

type CircleRequestsValue = {
  circles: Circle[];
  loadingCircles: boolean;
  requests: CircleRequest[];
  refreshCircles: () => Promise<void>;
  getCircleById: (id?: string) => Circle | undefined;
  createCircle: (payload: Partial<Circle> & { title: string }) => Promise<Circle | null>;
  toggleCircleActive: (circle: Circle) => Promise<void>;
  getStatus: (circle: Circle) => CircleStatus;
  sendRequest: (circleId: string) => void;
  cancelRequest: (circleId: string) => void;
  updateRequestStatus: (
    circleId: string,
    status: RequestStatus,
    rejectionReason?: string,
    userId?: string,
  ) => Promise<void>;
  removeStudentFromCircle: (
    circleId: string,
    userId: string,
    reason: string,
  ) => Promise<boolean>;
};

const CircleRequestsContext = createContext<CircleRequestsValue | null>(null);

function upsertRequest(
  list: CircleRequest[],
  incoming: CircleRequest,
): CircleRequest[] {
  const idx = list.findIndex(
    (r) =>
      r.circleId === incoming.circleId &&
      ((r.userId && incoming.userId && r.userId === incoming.userId) ||
        (!r.userId && !incoming.userId)),
  );
  if (idx === -1) return [incoming, ...list];
  const next = [...list];
  next[idx] = { ...next[idx], ...incoming };
  return next;
}

export function CircleRequestsProvider({ children }: { children: ReactNode }) {
  const { user, token, isAuthenticated } = useAuth();
  const { locale, t } = useTranslation();
  const [circles, setCircles] = useState<Circle[]>([]);
  const [requests, setRequests] = useState<CircleRequest[]>([]);
  const [loadingCircles, setLoadingCircles] = useState(false);

  const refreshCircles = useCallback(async () => {
    setLoadingCircles(true);
    try {
      const [loadedCircles, loadedRequests] = await Promise.all([
        fetchCirclesApi().catch(() => []),
        token
          ? fetchCircleRequestsApi(token).catch(() => [])
          : Promise.resolve([]),
      ]);
      setCircles(loadedCircles);
      setRequests(loadedRequests);
    } finally {
      setLoadingCircles(false);
    }
  }, [token]);

  useEffect(() => {
    if (!isAuthenticated) {
      setRequests([]);
      void fetchCirclesApi()
        .then(setCircles)
        .catch(() => setCircles([]));
      return;
    }
    void refreshCircles();
  }, [isAuthenticated, refreshCircles]);

  // Live WebSocket synchronization for all circle join / approve / reject / remove / catalog events
  useEffect(() => {
    if (!isAuthenticated || !token || isJwtExpired(token)) return;

    const handleRealtimeEvent = (envelope: CircleEventEnvelope) => {
      switch (envelope.event) {
        case CircleEventType.JOIN_REQUEST_CREATED:
        case CircleEventType.JOIN_REQUEST_APPROVED:
        case CircleEventType.JOIN_REQUEST_REJECTED:
        case CircleEventType.STUDENT_REMOVED: {
          const payload = envelope.payload as CircleRequestEventPayload;
          if (payload.request) {
            setRequests((prev) => upsertRequest(prev, payload.request!));
          }
          if (typeof payload.enrolledStudents === "number") {
            setCircles((prev) =>
              prev.map((c) =>
                c.id === payload.circleId
                  ? { ...c, enrolledStudents: payload.enrolledStudents! }
                  : c,
              ),
            );
          }
          if (
            envelope.event === CircleEventType.STUDENT_REMOVED &&
            user?.id &&
            payload.userId === user.id
          ) {
            Alert.alert(
              t("circles.removeStudentModalTitle"),
              payload.reason
                ? t("circles.rejectionReason", { reason: payload.reason })
                : t("circles.requestRejectedMsg"),
            );
          }
          break;
        }

        case CircleEventType.JOIN_REQUEST_CANCELLED: {
          const payload = envelope.payload as CircleRequestEventPayload;
          setRequests((prev) =>
            prev.filter(
              (r) => !(r.circleId === payload.circleId && r.userId === payload.userId),
            ),
          );
          if (typeof payload.enrolledStudents === "number") {
            setCircles((prev) =>
              prev.map((c) =>
                c.id === payload.circleId
                  ? { ...c, enrolledStudents: payload.enrolledStudents! }
                  : c,
              ),
            );
          }
          break;
        }

        case CircleEventType.CIRCLE_CREATED: {
          const { circle } = envelope.payload as CircleCatalogEventPayload;
          if (!circle?.id) break;
          setCircles((prev) =>
            prev.some((c) => c.id === circle.id)
              ? prev.map((c) => (c.id === circle.id ? circle : c))
              : [circle, ...prev],
          );
          break;
        }

        case CircleEventType.CIRCLE_UPDATED: {
          const { circle } = envelope.payload as CircleCatalogEventPayload;
          if (!circle?.id) break;
          setCircles((prev) =>
            prev.map((c) => (c.id === circle.id ? circle : c)),
          );
          break;
        }

        default:
          break;
      }
    };

    const client = new CirclesRealtimeClient(token, {
      onEvent: handleRealtimeEvent,
    });
    client.connect();

    return () => {
      client.dispose();
    };
  }, [isAuthenticated, t, token, user]);

  const getCircleById = useCallback(
    (id?: string) => circles.find((c) => c.id === id),
    [circles],
  );

  const createCircle = useCallback(
    async (payload: Partial<Circle> & { title: string }) => {
      if (!token) return null;
      const created = await createCircleApi(token, payload);
      setCircles((prev) =>
        prev.some((c) => c.id === created.id) ? prev : [created, ...prev],
      );
      return created;
    },
    [token],
  );

  const toggleCircleActive = useCallback(
    async (circle: Circle) => {
      if (!token) return;
      const nextActive = circle.isActive === false;
      const updated = await updateCircleApi(token, circle.id, {
        isActive: nextActive,
      });
      setCircles((prev) =>
        prev.map((c) => (c.id === circle.id ? updated : c)),
      );
    },
    [token],
  );

  const getStatus = useCallback(
    (circle: Circle): CircleStatus => {
      const request = requests.find(
        (r) =>
          r.circleId === circle.id &&
          (!r.userId || !user?.id || r.userId === user.id),
      );
      if (request?.status === "pending") return "pending";
      if (request?.status === "accepted") return "accepted";
      if (request?.status === "rejected") return "rejected";
      return "available";
    },
    [requests, user],
  );

  const sendRequest = useCallback(
    (circleId: string) => {
      if (!token) return;
      const optimistic: CircleRequest = {
        circleId,
        userId: user?.id,
        userName: user?.name,
        userEmail: user?.email,
        status: "pending",
        requestedAt: Date.now(),
      };
      setRequests((current) => upsertRequest(current, optimistic));
      void submitCircleRequestApi(token, circleId, locale).catch(() => {
        void refreshCircles();
      });
    },
    [locale, refreshCircles, token, user],
  );

  const cancelRequest = useCallback(
    (circleId: string) => {
      if (!token) return;
      setRequests((current) =>
        current.filter(
          (r) => !(r.circleId === circleId && (!r.userId || r.userId === user?.id)),
        ),
      );
      void cancelCircleRequestApi(token, circleId).catch(() => {
        void refreshCircles();
      });
    },
    [refreshCircles, token, user],
  );

  const updateRequestStatus = useCallback(
    async (
      circleId: string,
      status: RequestStatus,
      rejectionReason?: string,
      userId?: string,
    ) => {
      if (!token) return;
      setRequests((current) =>
        current.map((r) => {
          const matchesTarget =
            r.circleId === circleId && (!userId || r.userId === userId);
          return matchesTarget
            ? {
                ...r,
                status,
                rejectionReason:
                  status === "rejected" ? rejectionReason : undefined,
              }
            : r;
        }),
      );
      try {
        await updateCircleRequestStatusApi(
          token,
          circleId,
          status,
          rejectionReason,
          userId,
          locale,
        );
        await refreshCircles();
      } catch {
        await refreshCircles();
      }
    },
    [locale, refreshCircles, token],
  );

  const removeStudentFromCircle = useCallback(
    async (circleId: string, userId: string, reason: string): Promise<boolean> => {
      if (!token) return false;
      const cleanReason = reason.trim();
      if (cleanReason.length < 3) return false;

      try {
        await removeStudentFromCircleApi(
          token,
          circleId,
          userId,
          cleanReason,
          locale,
        );
        await refreshCircles();
        return true;
      } catch {
        await refreshCircles();
        return false;
      }
    },
    [locale, refreshCircles, token],
  );

  const value = useMemo<CircleRequestsValue>(
    () => ({
      circles,
      loadingCircles,
      requests,
      refreshCircles,
      getCircleById,
      createCircle,
      toggleCircleActive,
      getStatus,
      sendRequest,
      cancelRequest,
      updateRequestStatus,
      removeStudentFromCircle,
    }),
    [
      circles,
      loadingCircles,
      requests,
      refreshCircles,
      getCircleById,
      createCircle,
      toggleCircleActive,
      getStatus,
      sendRequest,
      cancelRequest,
      updateRequestStatus,
      removeStudentFromCircle,
    ],
  );

  return (
    <CircleRequestsContext.Provider value={value}>
      {children}
    </CircleRequestsContext.Provider>
  );
}

export function useCircleRequests() {
  const context = useContext(CircleRequestsContext);
  if (!context) {
    throw new Error(
      "useCircleRequests must be used within CircleRequestsProvider",
    );
  }
  return context;
}
