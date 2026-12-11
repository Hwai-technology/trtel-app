import type { QuestionType } from "./knowledge.entity.js";
import {
  cleanSafeString,
  hasInjectionPattern,
  type ValidationResult,
} from "../../core/validators/sanitize.validator.js";

export interface QuestionDto {
  text: string;
  type: QuestionType;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  category?: string;
  isPublished: boolean;
}

export interface ReminderDto {
  title: string;
  message: string;
  category?: string;
  scheduledAt: number | null;
  isPublished: boolean;
}

const VALID_TYPES: QuestionType[] = [
  "true_false",
  "multiple_choice",
  "single_choice",
];

export function validateQuestionInput(
  body: Record<string, unknown> | undefined,
): ValidationResult<QuestionDto> {
  const text = cleanSafeString(body?.text, 500);
  const type = body?.type as QuestionType;
  const explanation = cleanSafeString(body?.explanation ?? "", 600);
  const category = cleanSafeString(body?.category ?? "", 80);

  if (
    text.length < 5 ||
    hasInjectionPattern(text) ||
    hasInjectionPattern(explanation) ||
    hasInjectionPattern(category)
  ) {
    return { ok: false, error: "validation.invalidInput" };
  }

  if (!VALID_TYPES.includes(type)) {
    return { ok: false, error: "validation.invalidInput" };
  }

  let options: string[] = [];
  let correctAnswer = "";

  if (type === "true_false") {
    options = ["true", "false"];
    const rawAns = String(body?.correctAnswer ?? "").toLowerCase();
    if (rawAns !== "true" && rawAns !== "false") {
      return { ok: false, error: "validation.invalidInput" };
    }
    correctAnswer = rawAns;
  } else {
    const rawOptions = Array.isArray(body?.options) ? body.options : [];
    options = [
      ...new Set(
        rawOptions
          .map((o) => cleanSafeString(String(o), 200))
          .filter((o) => o.length > 0 && !hasInjectionPattern(o)),
      ),
    ].slice(0, 6);
    correctAnswer = cleanSafeString(String(body?.correctAnswer ?? ""), 200);
    if (options.length < 2 || !options.includes(correctAnswer)) {
      return { ok: false, error: "validation.invalidInput" };
    }
  }

  return {
    ok: true,
    data: {
      text,
      type,
      options,
      correctAnswer,
      ...(explanation ? { explanation } : {}),
      ...(category ? { category } : {}),
      isPublished: Boolean(body?.isPublished),
    },
  };
}

export function validateReminderInput(
  body: Record<string, unknown> | undefined,
): ValidationResult<ReminderDto> {
  const title = cleanSafeString(body?.title, 120);
  const message = cleanSafeString(body?.message, 600);
  const category = cleanSafeString(body?.category ?? "", 80);

  if (
    title.length < 2 ||
    message.length < 4 ||
    hasInjectionPattern(title) ||
    hasInjectionPattern(message) ||
    hasInjectionPattern(category)
  ) {
    return { ok: false, error: "validation.invalidInput" };
  }

  let scheduledAt: number | null = null;
  if (
    body?.scheduledAt !== undefined &&
    body?.scheduledAt !== null &&
    body?.scheduledAt !== ""
  ) {
    const ts = Number(body.scheduledAt);
    if (Number.isFinite(ts) && ts > 0) scheduledAt = ts;
  }

  return {
    ok: true,
    data: {
      title,
      message,
      ...(category ? { category } : {}),
      scheduledAt,
      isPublished: Boolean(body?.isPublished),
    },
  };
}
