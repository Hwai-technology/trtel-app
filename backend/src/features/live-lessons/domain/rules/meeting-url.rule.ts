import crypto from "node:crypto";

import { LESSON_LIMITS } from "../../contracts/index.js";

const DEFAULT_JITSI_BASE = "https://meet.jit.si";

export function generateMeetingUrl(baseUrl: string = DEFAULT_JITSI_BASE): string {
  const roomCode = `tarteel-${crypto.randomBytes(5).toString("hex")}`;
  return `${baseUrl.replace(/\/+$/, "")}/${roomCode}`;
}

export function resolveLessonMeetingUrl(
  requestedUrl?: string,
  circleMeetingUrl?: string,
): string {
  const candidate =
    typeof requestedUrl === "string" && requestedUrl.trim().startsWith("https://")
      ? requestedUrl.trim().slice(0, LESSON_LIMITS.MAX_MEETING_URL_LENGTH)
      : "";
  if (candidate) return candidate;

  const fallback =
    typeof circleMeetingUrl === "string" &&
    circleMeetingUrl.trim().startsWith("https://")
      ? circleMeetingUrl.trim().slice(0, LESSON_LIMITS.MAX_MEETING_URL_LENGTH)
      : "";
  return fallback || generateMeetingUrl();
}
