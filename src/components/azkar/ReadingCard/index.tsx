import { View, Text, Pressable, StyleSheet } from "react-native";
import { Check, ChevronLeft } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import type { TranslationKey } from "../../../interfaces/shared/i18n.interface";

import { styles } from "./styles";

export type ReadingCardState = "done" | "current" | "pending";

const ACTION_LABEL_KEYS: Record<ReadingCardState, TranslationKey> = {
  done: "azkar.actionReread",
  current: "azkar.actionReadNow",
  pending: "azkar.actionStart",
};

type ReadingCardProps = {
  number: number;
  title: string;
  subtitle?: string;
  text: string;
  repeat?: number;
  source: string;
  state: ReadingCardState;
  actionLabel?: string;
  onPress: () => void;
};

export default function ReadingCard({
  number,
  title,
  subtitle,
  text,
  repeat,
  source,
  state,
  actionLabel,
  onPress,
}: ReadingCardProps) {
  const { t, formatDigits } = useTranslation();
  const isDone = state === "done";
  const isCurrent = state === "current";
  const actionColor =
    state === "pending" ? THEME.colors.textSecondary : THEME.colors.primary;

  return (
    <Pressable
      style={[styles.card, isCurrent && styles.cardCurrent]}
      onPress={onPress}
    >
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View
            style={[
              styles.badge,
              isDone && styles.badgeDone,
              isCurrent && styles.badgeCurrent,
            ]}
          >
            {isDone ? (
              <Check size={14} color="#FFFFFF" />
            ) : (
              <Text
                style={[styles.badgeText, isCurrent && styles.badgeTextCurrent]}
              >
                {formatDigits(number)}
              </Text>
            )}
          </View>

          <Text style={styles.title}>{title}</Text>

          {isDone && (
            <View style={styles.statusChip}>
              <Check size={12} color={THEME.colors.primary} />
              <Text style={styles.statusText}>{t("azkar.statusReadDone")}</Text>
            </View>
          )}

          {isCurrent && (
            <View style={styles.statusChip}>
              <View style={styles.dot} />
              <Text style={styles.statusText}>{t("azkar.statusCurrentDhikr")}</Text>
            </View>
          )}
        </View>

        {repeat !== undefined && (
          <View
            style={[styles.repeatChip, isCurrent && styles.repeatChipCurrent]}
          >
            <Text
              style={[styles.repeatText, isCurrent && styles.repeatTextCurrent]}
            >
              {`${formatDigits(repeat)}x`}
            </Text>
          </View>
        )}
      </View>

      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

      <Text style={styles.text}>{`«${text}»`}</Text>

      <View style={styles.footer}>
        <Text style={styles.source}>{`${t("azkar.sourcePrefix")}${source}`}</Text>

        <View style={styles.action}>
          <ChevronLeft size={14} color={actionColor} />
          <Text style={[styles.actionText, { color: actionColor }]}>
            {actionLabel ?? t(ACTION_LABEL_KEYS[state])}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
