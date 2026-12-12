import { Pressable, StyleSheet, Text, View } from "react-native";
import { Shield, GraduationCap, User } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

interface DevAccountPreset {
  id: "admin" | "teacher" | "student";
  labelKey: TranslationKey;
  email: string;
  password: string;
}

/**
 * Env-driven quick-login presets (zero hardcoded passwords in source code).
 * Enabled ONLY when `EXPO_PUBLIC_ENABLE_QUICK_LOGIN=true` is set in `.env`
 * for internal QA/testing builds. Never enable for public store releases.
 */
function resolveQuickLoginPresets(): readonly DevAccountPreset[] {
  if (process.env.EXPO_PUBLIC_ENABLE_QUICK_LOGIN !== "true") {
    return [];
  }

  const candidates: DevAccountPreset[] = [
    {
      id: "admin",
      labelKey: "auth.devRoleAdmin",
      email: (
        process.env.EXPO_PUBLIC_QUICK_ADMIN_EMAIL || "admin@tarteel.app"
      ).trim(),
      password: (process.env.EXPO_PUBLIC_QUICK_ADMIN_PASSWORD || "").trim(),
    },
    {
      id: "teacher",
      labelKey: "auth.devRoleTeacher",
      email: (
        process.env.EXPO_PUBLIC_QUICK_TEACHER_EMAIL || "teacher@tarteel.app"
      ).trim(),
      password: (process.env.EXPO_PUBLIC_QUICK_TEACHER_PASSWORD || "").trim(),
    },
    {
      id: "student",
      labelKey: "auth.devRoleStudent",
      email: (
        process.env.EXPO_PUBLIC_QUICK_STUDENT_EMAIL || "student@tarteel.app"
      ).trim(),
      password: (process.env.EXPO_PUBLIC_QUICK_STUDENT_PASSWORD || "").trim(),
    },
  ];

  return candidates.filter((p) => p.email.length > 0 && p.password.length > 0);
}

interface DevQuickFillBarProps {
  onSelect: (email: string, password: string) => void;
}

export default function DevQuickFillBar({ onSelect }: DevQuickFillBarProps) {
  const { t, rowDirection, textAlign } = useTranslation();
  const presets = resolveQuickLoginPresets();

  if (presets.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { textAlign }]}>
        {t("auth.devQuickFillTitle")}
      </Text>
      <View style={[styles.row, { flexDirection: rowDirection }]}>
        {presets.map((preset) => {
          const Icon =
            preset.id === "admin"
              ? Shield
              : preset.id === "teacher"
                ? GraduationCap
                : User;
          return (
            <Pressable
              key={preset.id}
              style={[styles.chip, { flexDirection: rowDirection }]}
              onPress={() => onSelect(preset.email, preset.password)}
            >
              <View style={styles.iconWrap}>
                <Icon size={14} color={THEME.colors.primary} />
              </View>
              <Text
                style={styles.chipText}
                numberOfLines={1}
                maxFontSizeMultiplier={1.15}
                textBreakStrategy="simple"
              >
                {t(preset.labelKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F6FAF8",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#B7D9CD",
    borderRadius: THEME.radius.md,
    padding: 12,
    gap: 8,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  row: {
    gap: 8,
    flexWrap: "wrap",
  },
  chip: {
    flex: 1,
    minWidth: 116,
    minHeight: 44,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CFE5DC",
    borderRadius: THEME.radius.sm,
    paddingVertical: 9,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  iconWrap: {
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 22,
    paddingHorizontal: 8,
    flexShrink: 0,
    color: THEME.colors.primary,
    textAlign: "center",
  },
});
