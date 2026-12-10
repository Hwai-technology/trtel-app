import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Eye, EyeOff, PlusCircle, Trash2 } from "lucide-react-native";

import AppBar from "@/components/ui/AppBar";
import AppButton from "@/components/ui/AppButton";
import AppDropdown from "@/components/ui/AppDropdown";
import AppInput from "@/components/ui/AppInput";
import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import type {
  AdminQuestion,
  QuestionType,
} from "@/interfaces/shared/knowledge.interface";
import { styles } from "@/pages/admin/styles";
import {
  createAdminQuestionApi,
  deleteAdminQuestionApi,
  fetchAdminQuestionsApi,
  toggleQuestionPublishApi,
} from "@/services/api/knowledgeApi";
import { hasInjectionAttempt } from "@/utils/validation";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AdminQuestionsScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { token } = useAuth();
  const { t, formatDigits } = useTranslation();

  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [type, setType] = useState<QuestionType>("true_false");
  const [optionsText, setOptionsText] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("true");
  const [explanation, setExplanation] = useState("");
  const [category, setCategory] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msgKey, setMsgKey] = useState<TranslationKey | null>(null);
  const [isError, setIsError] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setQuestions(await fetchAdminQuestionsApi(token));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const typeOptions = [
    { label: t("knowledge.typeTrueFalse"), value: "true_false" },
    { label: t("knowledge.typeMultiple"), value: "multiple_choice" },
    { label: t("knowledge.typeSingle"), value: "single_choice" },
  ];

  const tfOptions = [
    { label: t("knowledge.trueLabel"), value: "true" },
    { label: t("knowledge.falseLabel"), value: "false" },
  ];

  const handleSave = async () => {
    if (!token) return;
    if (
      hasInjectionAttempt(text) ||
      hasInjectionAttempt(optionsText) ||
      hasInjectionAttempt(correctAnswer) ||
      hasInjectionAttempt(explanation)
    ) {
      setMsgKey("validation.injectionBlocked");
      setIsError(true);
      return;
    }

    const parsedOptions =
      type === "true_false"
        ? ["true", "false"]
        : optionsText
            .split(/[,،]/)
            .map((o) => o.trim())
            .filter(Boolean);

    if (
      text.trim().length < 5 ||
      (type !== "true_false" &&
        (parsedOptions.length < 2 ||
          !parsedOptions.includes(correctAnswer.trim())))
    ) {
      setMsgKey("validation.invalidInput");
      setIsError(true);
      return;
    }

    setSaving(true);
    setMsgKey(null);
    try {
      const created = await createAdminQuestionApi(token, {
        text: text.trim(),
        type,
        options: parsedOptions,
        correctAnswer: correctAnswer.trim(),
        explanation: explanation.trim() || undefined,
        category: category.trim() || undefined,
        isPublished,
      });
      setQuestions((prev) => [created, ...prev]);
      setText("");
      setOptionsText("");
      setExplanation("");
      setCategory("");
      setCorrectAnswer(type === "true_false" ? "true" : "");
      setMsgKey("knowledge.questionSaved");
      setIsError(false);
    } catch {
      setMsgKey("errors.serverError");
      setIsError(true);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (q: AdminQuestion) => {
    if (!token) return;
    const updated = await toggleQuestionPublishApi(token, q.id, !q.isPublished);
    setQuestions((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    await deleteAdminQuestionApi(token, id);
    setQuestions((prev) => prev.filter((x) => x.id !== id));
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("knowledge.adminQuestionsPage")}
        subtitle={t("knowledge.adminQuestionsSub")}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + THEME.spacing.xxxl },
        ]}
      >
        <View style={[styles.card, { gap: 10 }]}>
          <Text style={styles.cardTitle}>{t("knowledge.createQuestion")}</Text>

          <AppInput
            value={text}
            onChangeText={setText}
            placeholder={t("knowledge.questionText")}
          />

          <AppDropdown
            value={type}
            options={typeOptions}
            placeholder={t("knowledge.typeTrueFalse")}
            onSelect={(v) => {
              const next = v as QuestionType;
              setType(next);
              setCorrectAnswer(next === "true_false" ? "true" : "");
            }}
          />

          {type === "true_false" ? (
            <AppDropdown
              value={correctAnswer}
              options={tfOptions}
              placeholder={t("knowledge.trueLabel")}
              onSelect={setCorrectAnswer}
            />
          ) : (
            <>
              <AppInput
                value={optionsText}
                onChangeText={setOptionsText}
                placeholder={t("knowledge.optionsPlaceholder")}
              />
              <AppInput
                value={correctAnswer}
                onChangeText={setCorrectAnswer}
                placeholder={t("knowledge.correctAnswerPlaceholder")}
              />
            </>
          )}

          <AppInput
            value={explanation}
            onChangeText={setExplanation}
            placeholder={t("knowledge.explanationPlaceholder")}
          />
          <AppInput
            value={category}
            onChangeText={setCategory}
            placeholder={t("knowledge.categoryPlaceholder")}
          />

          <View
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={styles.cardSub}>{t("knowledge.publishNow")}</Text>
            <Switch
              value={isPublished}
              onValueChange={setIsPublished}
              trackColor={{ false: "#D9D6CC", true: THEME.colors.primary }}
            />
          </View>

          {msgKey ? (
            <Text
              style={{
                fontFamily: THEME.typography.fontFamily.medium,
                fontSize: 12,
                textAlign: "right",
                color: isError ? THEME.colors.errorText : THEME.colors.primary,
              }}
            >
              {t(msgKey)}
            </Text>
          ) : null}

          <AppButton
            title={t("knowledge.saveQuestion")}
            onPress={() => void handleSave()}
            loading={saving}
            icon={<PlusCircle size={16} color="#FFFFFF" />}
          />
        </View>

        {loading ? (
          <ActivityIndicator
            style={{ marginTop: 24 }}
            color={THEME.colors.primary}
          />
        ) : questions.length === 0 ? (
          <Text style={styles.emptyText}>{t("knowledge.emptyQuestions")}</Text>
        ) : (
          <View style={styles.section}>
            {questions.map((q) => (
              <View key={q.id} style={[styles.card, { gap: 8 }]}>
                <Text style={styles.cardTitle}>{q.text}</Text>
                <Text style={styles.cardSub}>
                  {t("knowledge.statsSummary", {
                    correct: formatDigits(q.correctCount),
                    incorrect: formatDigits(q.incorrectCount),
                  })}
                </Text>
                <View
                  style={{
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 4,
                  }}
                >
                  <Pressable
                    onPress={() => void handleTogglePublish(q)}
                    style={{
                      flexDirection: "row-reverse",
                      alignItems: "center",
                      gap: 5,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 99,
                      backgroundColor: q.isPublished ? "#E3F2ED" : "#F2EFE7",
                    }}
                  >
                    {q.isPublished ? (
                      <Eye size={14} color={THEME.colors.primary} />
                    ) : (
                      <EyeOff size={14} color={THEME.colors.textSecondary} />
                    )}
                    <Text
                      style={{
                        fontFamily: THEME.typography.fontFamily.bold,
                        fontSize: 11,
                        color: q.isPublished
                          ? THEME.colors.primary
                          : THEME.colors.textSecondary,
                      }}
                    >
                      {q.isPublished
                        ? t("knowledge.published")
                        : t("knowledge.draft")}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => void handleDelete(q.id)}
                    hitSlop={8}
                  >
                    <Trash2 size={16} color="#C0392B" />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
