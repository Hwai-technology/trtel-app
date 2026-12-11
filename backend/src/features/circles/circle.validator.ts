import {
  cleanSafeString,
  hasInjectionPattern,
  type ValidationResult,
} from "../../core/validators/sanitize.validator.js";

export interface CreateCircleDto {
  title: string;
  category: string;
  description: string;
  meetingDays: number[];
  frequency: string;
  startHour: number;
  startMinute: number;
  durationMinutes: number;
  sessionMode: string;
  maxStudents: number;
  isActive: boolean;
  tags: string[];
  meetingPlatform: string;
  meetingUrl?: string;
  teacherRole: string;
  teacherName: string;
  teacherBio: string;
  teacherExperience: string;
}

export function validateCreateCircleInput(
  body: Record<string, unknown> | undefined,
  defaultTeacherName: string,
): ValidationResult<CreateCircleDto> {
  const title = cleanSafeString(body?.title, 120);
  const category = cleanSafeString(body?.category, 80) || "حفظ ومراجعة";
  const description = cleanSafeString(body?.description, 1000);
  const teacherName =
    cleanSafeString(body?.teacherName, 80) || defaultTeacherName;
  const teacherRole = cleanSafeString(body?.teacherRole, 40) || "المعلم";

  if (
    title.length < 3 ||
    hasInjectionPattern(title) ||
    hasInjectionPattern(category) ||
    hasInjectionPattern(description) ||
    hasInjectionPattern(teacherName)
  ) {
    return { ok: false, error: "validation.invalidInput" };
  }

  const rawDays = Array.isArray(body?.meetingDays) ? body.meetingDays : [6, 2];
  const meetingDays = [
    ...new Set(
      rawDays
        .map((d) => Number(d))
        .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6),
    ),
  ];
  if (meetingDays.length === 0) meetingDays.push(6, 2);

  const startHour = Math.min(
    23,
    Math.max(0, Math.floor(Number(body?.startHour ?? 18))),
  );
  const startMinute = Math.min(
    59,
    Math.max(0, Math.floor(Number(body?.startMinute ?? 0))),
  );
  const durationMinutes = Math.min(
    240,
    Math.max(15, Math.floor(Number(body?.durationMinutes ?? 60))),
  );
  const maxStudents = Math.min(
    200,
    Math.max(1, Math.floor(Number(body?.maxStudents ?? 12))),
  );

  const tags = Array.isArray(body?.tags)
    ? body.tags
        .map((t) => cleanSafeString(String(t), 40))
        .filter((t) => t.length > 0 && !hasInjectionPattern(t))
        .slice(0, 6)
    : [];

  let meetingUrl: string | undefined;
  if (typeof body?.meetingUrl === "string" && body.meetingUrl.trim()) {
    const u = body.meetingUrl.trim();
    if (u.startsWith("https://") && !hasInjectionPattern(u)) {
      meetingUrl = u.slice(0, 300);
    }
  }

  return {
    ok: true,
    data: {
      title,
      category,
      description,
      meetingDays,
      frequency: cleanSafeString(body?.frequency, 40) || "أسبوعياً",
      startHour,
      startMinute,
      durationMinutes,
      sessionMode: cleanSafeString(body?.sessionMode, 40) || "تفاعلي مباشر",
      maxStudents,
      isActive: body?.isActive !== false,
      tags,
      meetingPlatform: cleanSafeString(body?.meetingPlatform, 40) || "Zoom",
      ...(meetingUrl ? { meetingUrl } : {}),
      teacherRole,
      teacherName,
      teacherBio: cleanSafeString(body?.teacherBio, 400),
      teacherExperience: cleanSafeString(body?.teacherExperience, 120),
    },
  };
}
