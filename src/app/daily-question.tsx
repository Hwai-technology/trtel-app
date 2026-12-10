import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import * as Notifications from "expo-notifications";
import { Bell, CheckCircle2, HelpCircle, XCircle } from "lucide-react-native";

import AppBar from "@/components/ui/AppBar";
import AppButton from "@/components/ui/AppButton";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useResponsive } from "@/hooks/useResponsive";
import type {
  AnswerSubmissionResult,
  PublicQuestion,
  ReminderItem,
} from "@/interfaces/shared/knowledge.interface";
import {
  fetchPublishedQuestionsApi,
  fetchPublishedRemindersApi,
  submitQuestionAnswerApi,
} from "@/services/api/knowledgeApi";

const logo = (
  <Image
    source={require("../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

function todayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function DailyQuestionScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t, formatDigits } = useTranslation();

  // Privacy-preserving local-only daily lock (never sent to server)
  const [answeredDaily, setAnsweredDaily] = usePersistedState<
    Record<string, string>
  >(STORAGE_KEYS.knowledge.answeredDaily, {});
  const [seenReminderIds, setSeenReminderIds] = usePersistedState<string[]>(
    STORAGE_KEYS.knowledge.seenReminders,
    [],
  );

  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [results, setResults] = useState<
    Record<string, AnswerSubmissionResult>
  >({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const today = todayDateKey();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [qs, rems] = await Promise.all([
        fetchPublishedQuestionsApi().catch(() => []),
        fetchPublishedRemindersApi().catch(() => []),
      ]);
      setQuestions(qs);
      setReminders(rems);

      // Deliver a one-time local notification for newly published reminders (no duplicates)
      if (Platform.OS !== "web" && rems.length > 0) {
        const unseen = rems.filter((r) => !seenReminderIds.includes(r.id));
        if (unseen.length > 0) {
          for (const rem of unseen.slice(0, 2)) {
            void Notifications.scheduleNotificationAsync({
              content: {
                title: rem.title,
                body: rem.message,
                sound: "default",
              },
              trigger: null,
            }).catch(() => {});
          }
          setSeenReminderIds((prev) => [
            ...new Set([...prev, ...unseen.map((r) => r.id)]),
          ]);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [seenReminderIds, setSeenReminderIds]);

  useEffect(() => {
    void load();
  }, [load]);

  const formatOptionLabel = (q: PublicQuestion, opt: string) => {
    if (q.type === "true_false") {
      return opt === "true"
        ? t("knowledge.trueLabel")
        : t("knowledge.falseLabel");
    }
    return opt;
  };

  const handleSubmit = async (q: PublicQuestion) => {
    const choice = selected[q.id];
    if (!choice || submittingId === q.id) return;
    setSubmittingId(q.id);
    try {
      const res = await submitQuestionAnswerApi(q.id, choice);
      setResults((prev) => ({ ...prev, [q.id]: res }));
      setAnsweredDaily((prev) => ({ ...prev, [q.id]: today }));
      setQuestions((prev) =>
        prev.map((item) =>
          item.id === q.id
            ? {
                ...item,
                correctCount: res.correctCount,
                incorrectCount: res.incorrectCount,
              }
            : item,
        ),
      );
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("knowledge.pageTitle")}
        subtitle={t("knowledge.pageSubtitle")}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + 32 },
        ]}
      >
        {loading ? (
          <ActivityIndicator
            style={{ marginTop: 32 }}
            color={THEME.colors.primary}
          />
        ) : (
          <>
            {/* Published Reminders */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Bell size={18} color="#9A6B2F" />
                <Text style={styles.sectionTitle}>
                  {t("knowledge.remindersSection")}
                </Text>
              </View>

              {reminders.length === 0 ? (
                <Text style={styles.emptyText}>
                  {t("knowledge.emptyReminders")}
                </Text>
              ) : (
                reminders.map((rem) => (
                  <View key={rem.id} style={styles.reminderCard}>
                    <Text style={styles.reminderTitle}>{rem.title}</Text>
                    <Text style={styles.reminderMsg}>{rem.message}</Text>
                  </View>
                ))
              )}
            </View>

            {/* Published Interactive Questions */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <HelpCircle size={18} color={THEME.colors.primary} />
                <Text style={styles.sectionTitle}>
                  {t("knowledge.questionsSection")}
                </Text>
              </View>

              {questions.length === 0 ? (
                <Text style={styles.emptyText}>
                  {t("knowledge.emptyQuestions")}
                </Text>
              ) : (
                questions.map((q) => {
                  const lockedToday = answeredDaily[q.id] === today;
                  const result = results[q.id];
                  const chosen = selected[q.id];

                  return (
                    <View key={q.id} style={styles.questionCard}>
                      <Text style={styles.questionText}>{q.text}</Text>

                      <View style={styles.optionsWrap}>
                        {q.options.map((opt) => {
                          const isSelected = chosen === opt;
                          return (
                            <Pressable
                              key={opt}
                              disabled={lockedToday || Boolean(result)}
                              onPress={() =>
                                setSelected((prev) => ({
                                  ...prev,
                                  [q.id]: opt,
                                }))
                              }
                              style={[
                                styles.optionBtn,
                                isSelected && styles.optionBtnActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.optionText,
                                  isSelected && styles.optionTextActive,
                                ]}
                              >
                                {formatOptionLabel(q, opt)}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      {result ? (
                        <View
                          style={[
                            styles.feedbackBox,
                            result.isCorrect
                              ? styles.feedbackCorrect
                              : styles.feedbackWrong,
                          ]}
                        >
                          <View style={styles.feedbackRow}>
                            {result.isCorrect ? (
                              <CheckCircle2
                                size={18}
                                color={THEME.colors.primary}
                              />
                            ) : (
                              <XCircle size={18} color="#C0392B" />
                            )}
                            <Text
                              style={[
                                styles.feedbackTitle,
                                {
                                  color: result.isCorrect
                                    ? THEME.colors.primary
                                    : "#C0392B",
                                },
                              ]}
                            >
                              {result.isCorrect
                                ? t("knowledge.correctFeedback")
                                : t("knowledge.incorrectFeedback")}
                            </Text>
                          </View>

                          <Text style={styles.feedbackSub}>
                            {t("knowledge.correctAnswerLabel", {
                              answer: formatOptionLabel(
                                q,
                                result.correctAnswer,
                              ),
                            })}
                          </Text>

                          {result.explanation ? (
                            <Text style={styles.feedbackSub}>
                              {result.explanation}
                            </Text>
                          ) : null}

                          <Text style={styles.statsText}>
                            {t("knowledge.statsSummary", {
                              correct: formatDigits(result.correctCount),
                              incorrect: formatDigits(result.incorrectCount),
                            })}
                          </Text>
                        </View>
                      ) : lockedToday ? (
                        <View style={styles.lockedBox}>
                          <Text style={styles.lockedText}>
                            {t("knowledge.answeredToday")}
                          </Text>
                          <Text style={styles.statsText}>
                            {t("knowledge.statsSummary", {
                              correct: formatDigits(q.correctCount),
                              incorrect: formatDigits(q.incorrectCount),
                            })}
                          </Text>
                        </View>
                      ) : (
                        <AppButton
                          title={t("knowledge.submitAnswer")}
                          onPress={() => void handleSubmit(q)}
                          disabled={!chosen}
                          loading={submittingId === q.id}
                          size="medium"
                        />
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: THEME.colors.background },
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 22 },
  section: { gap: 12 },
  sectionHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    lineHeight: 26,
    color: THEME.colors.text,
  },
  reminderCard: {
    backgroundColor: "#FBF7EA",
    borderWidth: 1,
    borderColor: "#E8DFC0",
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  reminderTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    lineHeight: 24,
    color: "#6E4B16",
    textAlign: "right",
  },
  reminderMsg: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13.5,
    lineHeight: 22,
    color: "#4A5D57",
    textAlign: "right",
  },
  questionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E8E4D8",
    padding: 16,
    gap: 12,
    ...THEME.shadows.small,
  },
  questionText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15.5,
    lineHeight: 25,
    color: THEME.colors.text,
    textAlign: "right",
  },
  optionsWrap: { gap: 8 },
  optionBtn: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#F6F4EC",
    borderWidth: 1,
    borderColor: "#E5E0D2",
  },
  optionBtnActive: {
    backgroundColor: "#E3F2ED",
    borderColor: THEME.colors.primary,
  },
  optionText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 14,
    lineHeight: 22,
    color: THEME.colors.text,
    textAlign: "right",
  },
  optionTextActive: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.primary,
  },
  feedbackBox: {
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  feedbackCorrect: {
    backgroundColor: "#E6F6F0",
    borderWidth: 1,
    borderColor: "#BFE4D6",
  },
  feedbackWrong: {
    backgroundColor: "#FDECEC",
    borderWidth: 1,
    borderColor: "#F5C6C6",
  },
  feedbackRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  feedbackTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
  },
  feedbackSub: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12.5,
    lineHeight: 20,
    color: THEME.colors.text,
    textAlign: "right",
  },
  statsText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11.5,
    color: THEME.colors.textSecondary,
    textAlign: "right",
    marginTop: 2,
  },
  lockedBox: {
    backgroundColor: "#F2EFE7",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  lockedText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12.5,
    color: "#4A5D57",
    textAlign: "right",
  },
  emptyText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    paddingVertical: 16,
  },
});
