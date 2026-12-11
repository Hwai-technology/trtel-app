import { useEffect } from "react";
import { useLocalSearchParams } from "expo-router";
import { View, Text, Pressable, StyleSheet } from "react-native";

import RouteStub from "@/features/azkar/components/RouteStub";
import { useAdhkarData } from "@/hooks/useAdhkarData";
import { useAzkarProgress } from "@/context/AzkarProgressContext";
import { useTranslation } from "@/context/SettingsContext";
import { THEME } from "@/constants/theme";

function getTodayKey() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export default function SessionScreen() {
  const { id, start } = useLocalSearchParams<{
    id: string;
    start?: string;
  }>();
  const { t, formatDigits } = useTranslation();
  const { getCategoryById, loading: loadingAdhkar } = useAdhkarData();

  const category = getCategoryById(id);

  const { sessions, isLoaded, startSession, incrementRepeat } =
    useAzkarProgress();

  const session = id ? sessions[id] : undefined;

  const parsedStart = Number(start ?? "1");
  const startIndex = Number.isFinite(parsedStart)
    ? Math.max(0, parsedStart - 1)
    : 0;

  const today = getTodayKey();

  const completedToday =
    session?.status === "completed" &&
    (session.completedOn ??
      (session.updatedAt
        ? [
            new Date(session.updatedAt).getFullYear(),
            String(new Date(session.updatedAt).getMonth() + 1).padStart(2, "0"),
            String(new Date(session.updatedAt).getDate()).padStart(2, "0"),
          ].join("-")
        : "")) === today;

  useEffect(() => {
    if (!isLoaded || !category || category.dhikrs.length === 0) {
      return;
    }

    if (!session) {
      startSession(category, startIndex);
      return;
    }

    // إذا كان الورد مكتملاً من يوم سابق، ابدأ ورداً جديداً
    if (session.status === "completed" && !completedToday) {
      startSession(category);
    }
  }, [isLoaded, category, session, startIndex, completedToday, startSession]);

  if (!category && loadingAdhkar) {
    return <RouteStub title={t("common.loading")} info={t("azkar.loadingAzkar")} />;
  }

  if (!category) {
    return <RouteStub title={t("azkar.categoryNotFound")} />;
  }

  const categoryTitle = category.titleKey ? t(category.titleKey) : category.title;

  if (category.dhikrs.length === 0) {
    return (
      <RouteStub
        title={categoryTitle}
        subtitle={t("azkar.sessionSubtitle")}
        info={t("azkar.emptyCategory")}
      />
    );
  }

  if (!isLoaded || !session) {
    return (
      <RouteStub
        title={categoryTitle}
        subtitle={t("azkar.sessionSubtitle")}
        info={t("azkar.restoringPosition")}
      />
    );
  }

  const isCompleted = session.status === "completed";

  const currentDhikr = category.dhikrs[session.currentDhikrIndex];

  const requiredRepeats = currentDhikr ? Math.max(1, currentDhikr.repeat) : 1;

  return (
    <RouteStub
      title={categoryTitle}
      subtitle={t("azkar.sessionSubtitle")}
      info={
        isCompleted
          ? t("azkar.sessionDoneToday")
          : t("azkar.dhikrProgressOf", {
              current: formatDigits(session.currentDhikrIndex + 1),
              total: formatDigits(category.dhikrs.length),
            })
      }
      links={[
        {
          label: t("azkar.backToCategory"),
          href: `/azkar/category/${category.id}`,
          mode: "dismissTo",
        },
      ]}
    >
      {!isCompleted && currentDhikr ? (
        <View style={styles.card}>
          <Text style={styles.position}>
            {t("azkar.dhikrNumber", {
              num: formatDigits(session.currentDhikrIndex + 1),
            })}
          </Text>

          <Text style={styles.dhikrText}>{currentDhikr.text}</Text>

          <Text style={styles.source}>
            {currentDhikr.sourceKey ? t(currentDhikr.sourceKey) : currentDhikr.source}
          </Text>

          <View style={styles.counterContainer}>
            <Text style={styles.counter}>
              {formatDigits(session.currentRepeatCount)} / {formatDigits(requiredRepeats)}
            </Text>

            <Text style={styles.counterLabel}>{t("azkar.repeatCountLabel")}</Text>
          </View>

          <Pressable
            onPress={() => incrementRepeat(category)}
            style={({ pressed }) => [
              styles.countButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.countButtonText}>
              {session.currentRepeatCount + 1 >= requiredRepeats
                ? t("azkar.completeDhikr")
                : t("azkar.tasbeehBtn")}
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.completedCard}>
          <Text style={styles.completedTitle}>
            {t("azkar.completedCategoryToday", { title: categoryTitle })}
          </Text>

          <Text style={styles.completedDescription}>
            {t("azkar.completedBlessing")}
          </Text>

          <Pressable
            onPress={() => startSession(category, 0, true)}
            style={({ pressed }) => [
              styles.countButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.countButtonText}>{t("azkar.actionReread")}</Text>
          </Pressable>
        </View>
      )}
    </RouteStub>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 20,
    alignItems: "center",
    gap: 18,
    ...THEME.shadows.small,
  },

  position: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.primary,
  },

  dhikrText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 22,
    lineHeight: 42,
    color: THEME.colors.text,
    textAlign: "center",
  },

  source: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },

  counterContainer: {
    alignItems: "center",
    gap: 4,
  },

  counter: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 24,
    color: THEME.colors.primary,
  },

  counterLabel: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },

  countButton: {
    width: "100%",
    minHeight: 48,
    borderRadius: 6,
    backgroundColor: THEME.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  countButtonText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: "#FFFFFF",
  },

  pressed: {
    opacity: 0.8,
  },

  completedCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 20,
    alignItems: "center",
    gap: 14,
    ...THEME.shadows.small,
  },

  completedTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.primary,
    textAlign: "center",
  },

  completedDescription: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    lineHeight: 24,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
});
