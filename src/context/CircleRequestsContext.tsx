import { createContext, useContext, type ReactNode } from "react";

import { usePersistedState } from "../hooks/usePersistedState";
import {
  SAMPLE_REQUESTS,
  type Circle,
  type CircleRequest,
  type CircleStatus,
  type RequestStatus,
} from "../constants/circles";

type CircleRequestsValue = {
  requests: CircleRequest[];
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
  const [requests, setRequests] = usePersistedState<CircleRequest[]>(
    "tarteel.circleRequestsV2",
    SAMPLE_REQUESTS,
  );

  // حالة الحلقة بتنحسب من طلب المستخدم
  const getStatus = (circle: Circle): CircleStatus => {
    const request = requests.find((r) => r.circleId === circle.id);
    if (request?.status === "pending") return "pending";
    if (request?.status === "accepted") return "accepted";
    return "available"; // ما في طلب، أو انرفض
  };

  // طلب جديد (بيستبدل أي طلب قديم لنفس الحلقة، مثل المرفوض)
  const sendRequest = (circleId: string) => {
    setRequests((current) => [
      { circleId, status: "pending", requestedAt: Date.now() },
      ...current.filter((r) => r.circleId !== circleId),
    ]);
  };

  const cancelRequest = (circleId: string) => {
    setRequests((current) => current.filter((r) => r.circleId !== circleId));
  };

  const updateRequestStatus = (
    circleId: string,
    status: RequestStatus,
    rejectionReason?: string,
  ) => {
    setRequests((current) =>
      current.map((r) =>
        r.circleId === circleId
          ? {
              ...r,
              status,
              rejectionReason:
                status === "rejected"
                  ? rejectionReason ?? "تم رفض الطلب من قِبل الإدارة."
                  : undefined,
            }
          : r,
      ),
    );
  };

  return (
    <CircleRequestsContext.Provider
      value={{
        requests,
        getStatus,
        sendRequest,
        cancelRequest,
        updateRequestStatus,
      }}
    >
      {children}
    </CircleRequestsContext.Provider>
  );
}

export function useCircleRequests() {
  const context = useContext(CircleRequestsContext);
  if (!context) {
    throw new Error("useCircleRequests لازم تنستخدم داخل CircleRequestsProvider");
  }
  return context;
}