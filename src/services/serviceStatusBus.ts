export type ServiceAvailability = "online" | "offline" | "maintenance";

type StatusListener = (status: ServiceAvailability) => void;
type RecoveryListener = () => void;

let currentStatus: ServiceAvailability = "online";
const statusListeners = new Set<StatusListener>();
const recoveryListeners = new Set<RecoveryListener>();

export function getServiceStatus(): ServiceAvailability {
  return currentStatus;
}

export function setServiceStatus(next: ServiceAvailability): void {
  const prev = currentStatus;
  if (prev === next) return;
  currentStatus = next;
  statusListeners.forEach((fn) => {
    try {
      fn(next);
    } catch {
      // Ignore listener errors
    }
  });
  if (prev !== "online" && next === "online") {
    recoveryListeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // Ignore listener errors
      }
    });
  }
}

export function reportServiceOnline(): void {
  setServiceStatus("online");
}

export function reportServiceOffline(): void {
  setServiceStatus("offline");
}

export function reportServiceMaintenance(): void {
  setServiceStatus("maintenance");
}

export function subscribeServiceStatus(listener: StatusListener): () => void {
  statusListeners.add(listener);
  return () => {
    statusListeners.delete(listener);
  };
}

export function subscribeServiceRecovery(listener: RecoveryListener): () => void {
  recoveryListeners.add(listener);
  return () => {
    recoveryListeners.delete(listener);
  };
}
