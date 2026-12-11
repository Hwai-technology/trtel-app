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

const DEV_PRESETS: readonly DevAccountPreset[] = [
  {
    id: "admin",
    labelKey: "auth.devRoleAdmin",
    email: "admin@tarteel.app",
    password: "Admin123!",
  },
  {
    id: "teacher",
    labelKey: "auth.devRoleTeacher",
    email: "teacher@tarteel.app",
    password: "Teacher123!",
  },
  {
    id: "student",
    labelKey: "auth.devRoleStudent",
    email: "student@tarteel.app",
    password: "Student123!",
  },
];

interface DevQuickFillBarProps {
  onSelect: (email: string, password: string) => void;
}

export default function DevQuickFillBar({ onSelect }: DevQuickFillBarProps) {
  const { t, rowDirection, textAlign } = useTranslation();

  if (!__DEV__) return null;

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { textAlign }]}>
        {t("auth.devQuickFillTitle")}
      </Text>
      <View style={[styles.row, { flexDirection: rowDirection }]}>
        {DEV_PRESETS.map((preset) => {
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
              <Icon size={14} color={THEME.colors.primary} />
              <Text style={styles.chipText}>{t(preset.labelKey)}</Text>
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
    minWidth: 88,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CFE5DC",
    borderRadius: THEME.radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
});
