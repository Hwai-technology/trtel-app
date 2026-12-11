import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, usePathname, type Href } from "expo-router";
import { Radio, X } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import type { LessonSessionDto } from "@/features/live-lessons/contracts";
import { triggerTurnAlertNotification } from "@/services/lessonNotifications";
import { fetchMyActiveLessonsApi } from "../services/lesson-lifecycle.api";

const FOREGROUND_CHECK_MS = 10_000;

/**
 * Zero-WebSocket lightweight student alert banner for active lessons in enrolled circles.
 * - Uses a single tiny REST check (`GET /lessons/my-active`) on foreground/login only.
 * - Triggers an immediate local OS notification + vibration (works in Expo Go on Android!)
 *   and displays a prominent top banner to join the live lesson in one tap.
 */
export default function LiveLessonAlertBanner() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { user, token, isAuthenticated } = useAuth();
  const { t, rowDirection, textAlign } = useTranslation();

  const [activeSession, setActiveSession] = useState<LessonSessionDto | null>(null);
  const alertedIdsRef = useRef<Set<string>>(new Set());
  const dismissedIdsRef = useRef<Set<string>>(new Set());

  const isInsideLesson = pathname?.startsWith("/lesson/") ?? false;

  const checkActiveLessons = useCallback(async () => {
    if (!isAuthenticated || !token || !user || user.role !== "student") return;
    if (AppState.currentState !== "active") return;
    try {
      const sessions = await fetchMyActiveLessonsApi(token);
      const latest = sessions[0] ?? null;
      if (!latest) {
        setActiveSession(null);
        return;
      }

      if (!alertedIdsRef.current.has(latest.id)) {
        alertedIdsRef.current.add(latest.id);
        void triggerTurnAlertNotification(
          t("lesson.lessonStartedNotifTitle"),
          t("lesson.lessonStartedNotifBody", { title: latest.circleTitle }),
        );
      }

      if (!dismissedIdsRef.current.has(latest.id)) {
        setActiveSession(latest);
      }
    } catch {
      // Ignore transient network errors
    }
  }, [isAuthenticated, t, token, user]);

  useEffect(() => {
    if (!isAuthenticated || !token || user?.role !== "student") {
      setActiveSession(null);
      return;
    }

    void checkActiveLessons();
    const timer = setInterval(() => {
      if (!isInsideLesson) void checkActiveLessons();
    }, FOREGROUND_CHECK_MS);

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && !isInsideLesson) {
        void checkActiveLessons();
      }
    });

    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [checkActiveLessons, isAuthenticated, isInsideLesson, token, user?.role]);

  if (!activeSession || isInsideLesson) return null;

  return (
    <View style={[styles.wrap, { top: insets.top + 8 }]}>
      <View style={[styles.banner, { flexDirection: rowDirection }]}>
        <View style={[styles.info, { flexDirection: rowDirection }]}>
          <View style={styles.iconBox}>
            <Radio size={18} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { textAlign }]} numberOfLines={1}>
              {t("lesson.lessonStartedNotifTitle")}
            </Text>
            <Text style={[styles.sub, { textAlign }]} numberOfLines={1}>
              {activeSession.circleTitle}
            </Text>
          </View>
        </View>

        <View style={[styles.actions, { flexDirection: rowDirection }]}>
          <Pressable
            style={styles.joinBtn}
            onPress={() => {
              const id = activeSession.id;
              dismissedIdsRef.current.add(id);
              setActiveSession(null);
              router.push(`/lesson/${id}` as Href);
            }}
          >
            <Text style={styles.joinText}>{t("lesson.joinNowBtn")}</Text>
          </Pressable>

          <Pressable
            hitSlop={8}
            onPress={() => {
              dismissedIdsRef.current.add(activeSession.id);
              setActiveSession(null);
            }}
          >
            <X size={18} color="rgba(255,255,255,0.85)" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 12,
    right: 12,
    zIndex: 999,
  },
  banner: {
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    ...THEME.shadows.medium,
  },
  info: {
    flex: 1,
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: "#FFFFFF",
  },
  sub: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: "rgba(255,255,255,0.88)",
  },
  actions: {
    alignItems: "center",
    gap: 8,
  },
  joinBtn: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: THEME.radius.sm,
  },
  joinText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
});
