import { createContext, useContext, type ReactNode } from "react";

import { usePersistedState } from "../hooks/usePersistedState";

type DuaProgressValue = {
  isRead: (duaId: string) => boolean;
  markRead: (duaId: string) => void;
  resetDuas: (duaIds: string[]) => void;
};

const DuaProgressContext = createContext<DuaProgressValue | null>(null);

export function DuaProgressProvider({ children }: { children: ReactNode }) {
  // رقم الدعاء ← وقت قراءته
  const [readDuas, setReadDuas] = usePersistedState<Record<string, number>>(
    "tarteel.readDuas",
    {},
  );

  const isRead = (duaId: string) => duaId in readDuas;

  const markRead = (duaId: string) => {
    setReadDuas((current) => ({ ...current, [duaId]: Date.now() }));
  };

  const resetDuas = (duaIds: string[]) => {
    setReadDuas((current) => {
      const next = { ...current };
      duaIds.forEach((id) => delete next[id]);
      return next;
    });
  };

  return (
    <DuaProgressContext.Provider value={{ isRead, markRead, resetDuas }}>
      {children}
    </DuaProgressContext.Provider>
  );
}

export function useDuaProgress() {
  const context = useContext(DuaProgressContext);
  if (!context) {
    throw new Error("useDuaProgress لازم تنستخدم داخل DuaProgressProvider");
  }
  return context;
}
