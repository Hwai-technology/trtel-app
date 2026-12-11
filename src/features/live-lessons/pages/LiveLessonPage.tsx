import { useCallback } from "react";
import { ActivityIndicator, Image, ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import {
  TERMINAL_LESSON_STATUSES,
  type LessonQueueEntryDto,
} from "@/features/live-lessons/contracts";

import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { triggerTurnAlertNotification } from "@/services/lessonNotifications";
import CurrentStudentCard from "../components/CurrentStudentCard";
import LessonHeroCard from "../components/LessonHeroCard";
import LessonQueueList from "../components/LessonQueueList";
import LessonStatsBar from "../components/LessonStatsBar";
import StudentTurnPanel from "../components/StudentTurnPanel";
import TeacherControlsCard from "../components/TeacherControlsCard";
import { layoutStyles as styles } from "../components/styles";
import { useLiveLessonActions } from "../hooks/useLiveLessonActions";
import { useLiveLessonSocket } from "../websocket/useLiveLessonSocket";

export default function LiveLessonPage() {
  const insets = useSafeAreaInsets();
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const { user, token } = useAuth();
  const { t, textAlign } = useTranslation();

  const handleTurnNotified = useCallback(
    (_entry: LessonQueueEntryDto) => {
      void triggerTurnAlertNotification(
        t("lesson.yourTurnTitle"),
        t("lesson.yourTurnBody"),
      );
    },
    [t],
  );

  const {
    snapshot,
    participantRole,
    connectionState,
    loading,
    error,
    setError,
    applyLocalSnapshot,
  } = useLiveLessonSocket({
    sessionId,
    token,
    currentUserId: user?.id,
    onTurnNotification: handleTurnNotified,
  });

  const actions = useLiveLessonActions({
    sessionId,
    token,
    userId: user?.id,
    snapshot,
    applyLocalSnapshot,
    setError,
  });

  const translateError = (code: string) => {
    const label = t(code as TranslationKey);
    return label === code ? t("errors.serverError") : label;
  };

  if (loading && !snapshot) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <AppBar title={t("lesson.liveLessonTitle")} onBack={() => router.back()} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={THEME.colors.primary} />
          <Text style={styles.mutedText}>{t("lesson.connection.connecting")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!snapshot) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <AppBar title={t("lesson.liveLessonTitle")} onBack={() => router.back()} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>
            {error ? translateError(error) : t("lesson.sessionNotFound")}
          </Text>
          <AppButton title={t("common.close")} onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const { session, queue, stats } = snapshot;
  const isTeacher = participantRole === "teacher";
  const isEnded = TERMINAL_LESSON_STATUSES.includes(session.status);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={isTeacher ? t("lesson.teacherConsole") : t("lesson.studentRoom")}
        subtitle={session.circleTitle}
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 32 },
        ]}
      >
        {error ? (
          <View style={styles.errorBanner}>
            <Text style={[styles.errorText, { textAlign }]}>
              {translateError(error)}
            </Text>
          </View>
        ) : null}

        <LessonHeroCard session={session} connectionState={connectionState} />

        {isEnded ? (
          <View style={styles.card}>
            <Text style={[styles.sectionTitle, { textAlign }]}>
              {t("lesson.completedBanner")}
            </Text>
          </View>
        ) : null}

        {!isTeacher && !isEnded ? (
          <StudentTurnPanel
            myEntry={actions.myEntry}
            remainingAcceptSeconds={actions.remainingAcceptSeconds}
            busy={actions.busy}
            onAcceptTurn={actions.onAcceptTurn}
            onFinishReading={actions.onFinishTurn}
            onJoinQueue={actions.onJoinQueue}
            onLeaveQueue={actions.onLeaveQueue}
          />
        ) : null}

        <LessonStatsBar stats={stats} />
        <CurrentStudentCard
          currentEntry={actions.currentEntry}
          remainingAcceptSeconds={actions.remainingAcceptSeconds}
        />

        {isTeacher && !isEnded ? (
          <TeacherControlsCard
            session={session}
            stats={stats}
            currentEntry={actions.currentEntry}
            busy={actions.busy}
            onCallNext={actions.onCallNext}
            onFinishTurn={actions.onFinishTurn}
            onRenotify={actions.onRenotify}
            onSkip={actions.onSkip}
            onTogglePause={actions.onTogglePause}
            onEndLesson={actions.onEndLesson}
          />
        ) : null}

        <LessonQueueList
          session={session}
          queue={queue}
          isTeacher={isTeacher}
          hasActiveTurn={Boolean(actions.currentEntry)}
          busy={actions.busy}
          onSelectStudent={actions.onSelectStudent}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
