import { createContext, useContext, type ReactNode } from "react";

import { usePersistedState } from "../hooks/usePersistedState";
import { dateKey } from "../utils/date";
import type { AzkarCategory, Dhikr } from "../constants/azkar";

export type SessionStatus = "in_progress" | "completed";

export type AzkarSession = {
  status: SessionStatus;
  currentDhikrIndex: number; // وين واقفة بالجلسة (يبدأ من 0)
  currentRepeatCount: number;
  completedIndexes?: number[]; // الأذكار اللي خلصتيها (جديد)
  updatedAt: number;
  completedOn?: string;
};

export type CategoryStats = {
  total: number;
  completed: number;
  percent: number;
  remaining: number;
  currentIndex: number; // أول ذكر ما خلص (-1 إذا خلصوا كلهم)
  currentDhikr: Dhikr | undefined;
  started: boolean; // في جلسة فعّالة اليوم؟
  completedIndexes: number[];
};

type AzkarProgressValue = {
  sessions: Record<string, AzkarSession>;
  isLoaded: boolean;
  lastCategoryId: string | null;
  startSession: (
    category: AzkarCategory,
    startIndex?: number,
    restart?: boolean,
  ) => void;
  incrementRepeat: (category: AzkarCategory) => void;
  getStats: (category: AzkarCategory) => CategoryStats;
};

const AzkarProgressContext = createContext<AzkarProgressValue | null>(null);

// الأذكار المكتملة (بنفهم الجلسات القديمة اللي ما فيها completedIndexes)
function completedOf(session: AzkarSession | undefined, total: number) {
  if (!session) return [];
  if (session.status === "completed") {
    return Array.from({ length: total }, (_, i) => i);
  }
  return (
    session.completedIndexes ??
    Array.from({ length: session.currentDhikrIndex }, (_, i) => i)
  );
}

// ورد مكتمل من يوم سابق = ورد جديد
function isStaleSession(session: AzkarSession) {
  if (session.status !== "completed") return false;
  return (session.completedOn ?? dateKey(session.updatedAt)) !== dateKey();
}

export function AzkarProgressProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions, isLoaded] = usePersistedState<
    Record<string, AzkarSession>
  >("tarteel.azkarSessions", {});

  // آخر قسم اشتغلتي فيه
  const lastCategoryId =
    Object.entries(sessions).sort(
      ([, a], [, b]) => b.updatedAt - a.updatedAt,
    )[0]?.[0] ?? null;

  // بيبدأ جلسة من ذكر معيّن، وبيحافظ على اللي خلصتيه (إلا إذا restart)
  const startSession = (
    category: AzkarCategory,
    startIndex = 0,
    restart = false,
  ) => {
    const total = category.dhikrs.length;
    const index = Math.min(Math.max(startIndex, 0), Math.max(total - 1, 0));

    setSessions((current) => {
      const existing = current[category.id];
      const keep = !!existing && !restart && !isStaleSession(existing);

      return {
        ...current,
        [category.id]: {
          status: "in_progress",
          currentDhikrIndex: index,
          currentRepeatCount: 0,
          completedIndexes: keep ? completedOf(existing, total) : [],
          updatedAt: Date.now(),
        },
      };
    });
  };

  // ضغطة "تسبيح": بتزيد العدّاد، وبتنقل للذكر اللي بعده لما يكتمل
  const incrementRepeat = (category: AzkarCategory) => {
    setSessions((current) => {
      const session = current[category.id];
      if (!session || session.status === "completed") return current;

      const dhikr = category.dhikrs[session.currentDhikrIndex];
      if (!dhikr) return current;

      const required = Math.max(1, dhikr.repeat);
      const nextCount = session.currentRepeatCount + 1;
      const now = Date.now();

      // لسا ما خلص تكرار هالذكر
      if (nextCount < required) {
        return {
          ...current,
          [category.id]: { ...session, currentRepeatCount: nextCount, updatedAt: now },
        };
      }

      // خلص هالذكر: ضيفيه للمكتملين
      const total = category.dhikrs.length;
      const done = new Set(completedOf(session, total));
      done.add(session.currentDhikrIndex);
      const completedIndexes = Array.from(done).sort((a, b) => a - b);

      // خلصوا كلهم: اكتمل الورد
      if (completedIndexes.length >= total) {
        return {
          ...current,
          [category.id]: {
            ...session,
            status: "completed",
            currentRepeatCount: 0,
            completedIndexes,
            updatedAt: now,
            completedOn: dateKey(now),
          },
        };
      }

      // روحي لأول ذكر ما خلص بعد الحالي (وإذا ما في، من البداية)
      const order = Array.from({ length: total }, (_, i) => i);
      const cut = session.currentDhikrIndex + 1;
      const nextIndex =
        [...order.slice(cut), ...order.slice(0, cut)].find((i) => !done.has(i)) ??
        session.currentDhikrIndex;

      return {
        ...current,
        [category.id]: {
          ...session,
          currentDhikrIndex: nextIndex,
          currentRepeatCount: 0,
          completedIndexes,
          updatedAt: now,
        },
      };
    });
  };

  // أرقام الشاشات (٣٣٪، بقي ٨، حالة كل ذكر) بتنحسب من الجلسة
  const getStats = (category: AzkarCategory): CategoryStats => {
    const total = category.dhikrs.length;
    const session = sessions[category.id];

    const started = !!session && !isStaleSession(session);
    const completedIndexes = started ? completedOf(session, total) : [];
    const done = new Set(completedIndexes);
    const completed = completedIndexes.length;

    const currentIndex = category.dhikrs.findIndex((_, i) => !done.has(i));

    return {
      total,
      completed,
      percent: total === 0 ? 0 : Math.round((completed / total) * 100),
      remaining: total - completed,
      currentIndex,
      currentDhikr: currentIndex >= 0 ? category.dhikrs[currentIndex] : undefined,
      started,
      completedIndexes,
    };
  };

  return (
    <AzkarProgressContext.Provider
      value={{
        sessions,
        isLoaded,
        lastCategoryId,
        startSession,
        incrementRepeat,
        getStats,
      }}
    >
      {children}
    </AzkarProgressContext.Provider>
  );
}

export function useAzkarProgress() {
  const context = useContext(AzkarProgressContext);
  if (!context) {
    throw new Error("useAzkarProgress لازم تنستخدم داخل AzkarProgressProvider");
  }
  return context;
}