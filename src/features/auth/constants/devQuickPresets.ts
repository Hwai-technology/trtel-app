import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export type DevAccountRole = "admin" | "teacher" | "student";

export interface DevAccountPreset {
  id: DevAccountRole;
  labelKey: TranslationKey;
  email: string;
  password: string;
}

/**
 * Env-driven quick-login presets (zero hardcoded passwords in source code).
 * Enabled ONLY when `EXPO_PUBLIC_ENABLE_QUICK_LOGIN=true` is set in `.env`
 * for internal QA/testing builds. Never enable for public store releases.
 */
export function resolveQuickLoginPresets(): readonly DevAccountPreset[] {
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
