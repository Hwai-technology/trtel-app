import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SEMVER_REGEX = /^\d+\.\d+\.\d+$/;
const INJECTION_REGEX =
  /(<script|<\/script|javascript:|onerror=|onload=|\0|\$where|\$ne|\$gt|\$lt|\$regex|[{}])/i;

export function hasInjectionAttempt(value: string): boolean {
  return INJECTION_REGEX.test(value);
}

export function isValidEmail(email: string): boolean {
  const clean = email.trim();
  return !hasInjectionAttempt(clean) && EMAIL_REGEX.test(clean);
}

export function validateLoginForm(
  email: string,
  password: string,
): TranslationKey | null {
  const cleanEmail = email.trim();
  if (hasInjectionAttempt(cleanEmail) || hasInjectionAttempt(password)) {
    return "validation.injectionBlocked";
  }
  if (!EMAIL_REGEX.test(cleanEmail)) {
    return "validation.invalidEmail";
  }
  if (password.length < 8) {
    return "validation.shortPassword";
  }
  return null;
}

export function validateRegisterForm(
  name: string,
  email: string,
  password: string,
): TranslationKey | null {
  const cleanName = name.trim();
  if (hasInjectionAttempt(cleanName)) {
    return "validation.injectionBlocked";
  }
  if (cleanName.length < 2) {
    return "validation.shortName";
  }
  return validateLoginForm(email, password);
}

export function validateCreateCircleForm(input: {
  title: string;
  category: string;
  description: string;
  teacherName: string;
}): TranslationKey | null {
  const fields = [
    input.title,
    input.category,
    input.description,
    input.teacherName,
  ];
  if (fields.some((f) => hasInjectionAttempt(f))) {
    return "validation.injectionBlocked";
  }
  if (input.title.trim().length < 3) {
    return "validation.shortTitle";
  }
  return null;
}

export function validateSemverString(version: string): TranslationKey | null {
  const trimmed = version.trim();
  if (hasInjectionAttempt(trimmed)) return "validation.injectionBlocked";
  if (!SEMVER_REGEX.test(trimmed)) return "validation.invalidVersion";
  return null;
}
