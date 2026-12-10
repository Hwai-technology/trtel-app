import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  Circle,
  CircleRequest,
  CircleStatus,
  RequestStatus,
} from "@/interfaces/circles/circle.interface";
import { useAuth } from "@/context/AuthContext";
import {
  cancelCircleRequestApi,
  createCircleApi,
  fetchCircleRequestsApi,
  fetchCirclesApi,
  submitCircleRequestApi,
  updateCircleApi,
  updateCircleRequestStatusApi,
} from "@/services/api/circlesApi";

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
  ) => void;
};

const CircleRequestsContext = createContext<CircleRequestsValue | null>(null);

export function CircleRequestsProvider({ children }: { children: ReactNode }) {
  const { token, isAuthenticated } = useAuth();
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

  const getCircleById = useCallback(
    (id?: string) => circles.find((c) => c.id === id),
    [circles],
  );

  const createCircle = useCallback(
    async (payload: Partial<Circle> & { title: string }) => {
      if (!token) return null;
      const created = await createCircleApi(token, payload);
      setCircles((prev) => [created, ...prev]);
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
      const request = requests.find((r) => r.circleId === circle.id);
      if (request?.status === "pending") return "pending";
      if (request?.status === "accepted") return "accepted";
      return "available";
    },
    [requests],
  );

  const sendRequest = useCallback(
    (circleId: string) => {
      if (!token) return;
      const optimistic: CircleRequest = {
        circleId,
        status: "pending",
        requestedAt: Date.now(),
      };
      setRequests((current) => [
        optimistic,
        ...current.filter((r) => r.circleId !== circleId),
      ]);
      void submitCircleRequestApi(token, circleId).catch(() => {
        void refreshCircles();
      });
    },
    [refreshCircles, token],
  );

  const cancelRequest = useCallback(
    (circleId: string) => {
      if (!token) return;
      setRequests((current) => current.filter((r) => r.circleId !== circleId));
      void cancelCircleRequestApi(token, circleId).catch(() => {
        void refreshCircles();
      });
    },
    [refreshCircles, token],
  );

  const updateRequestStatus = useCallback(
    (circleId: string, status: RequestStatus, rejectionReason?: string) => {
      if (!token) return;
      setRequests((current) =>
        current.map((r) =>
          r.circleId === circleId
            ? {
                ...r,
                status,
                rejectionReason:
                  status === "rejected" ? rejectionReason : undefined,
              }
            : r,
        ),
      );
      void updateCircleRequestStatusApi(
        token,
        circleId,
        status,
        rejectionReason,
      ).catch(() => {
        void refreshCircles();
      });
    },
    [refreshCircles, token],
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
