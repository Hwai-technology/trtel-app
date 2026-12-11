import type { UserRole } from "./user.entity.js";
import {
  cleanSafeString,
  hasInjectionPattern,
  validateEmail,
  validatePassword,
  type ValidationResult,
} from "../../core/validators/sanitize.validator.js";

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
  role: Exclude<UserRole, "admin">;
  phone: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export function validateRegisterInput(
  body: Record<string, unknown> | undefined,
): ValidationResult<RegisterDto> {
  const name = cleanSafeString(body?.name, 80);
  const email = validateEmail(body?.email);
  const password = validatePassword(body?.password);
  const role: Exclude<UserRole, "admin"> =
    body?.role === "teacher" ? "teacher" : "student";
  const rawPhone = cleanSafeString(body?.phone ?? "", 24);
  const phone = /^\+\d{7,15}$/.test(rawPhone) ? rawPhone : "";

  if (
    name.length < 2 ||
    hasInjectionPattern(name) ||
    !email ||
    !password ||
    (rawPhone && !phone)
  ) {
    return { ok: false, error: "auth.invalidInput" };
  }
  return { ok: true, data: { name, email, password, role, phone } };
}

export function validateLoginInput(
  body: Record<string, unknown> | undefined,
): ValidationResult<LoginDto> {
  const email = validateEmail(body?.email);
  const password = validatePassword(body?.password);
  if (!email || !password) {
    return { ok: false, error: "auth.invalidCredentials" };
  }
  return { ok: true, data: { email, password } };
}
