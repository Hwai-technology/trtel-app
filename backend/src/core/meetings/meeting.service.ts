import crypto from "node:crypto";

export interface MeetingCreationOptions {
  title: string;
  preferredUrl?: string;
  circleDefaultUrl?: string;
  maxUrlLength?: number;
}

export interface MeetingDetails {
  provider: "jitsi_meet" | "custom";
  meetingUrl: string;
  roomCode: string;
  createdAt: number;
}

export interface MeetingProvider {
  createMeeting(options: MeetingCreationOptions): MeetingDetails;
}

const DEFAULT_JITSI_BASE_URL = "https://meet.jit.si";
const DEFAULT_MAX_URL_LENGTH = 300;

/**
 * Real, free, open-source instant video/audio meetings via Jitsi Meet (`meet.jit.si`).
 * Any generated room URL opens a live, working meeting immediately on Web, Android, and iOS
 * with zero API keys or paid subscriptions required.
 */
export class JitsiMeetProvider implements MeetingProvider {
  constructor(
    private readonly baseUrl: string = process.env.MEETING_BASE_URL ||
      DEFAULT_JITSI_BASE_URL,
  ) {}

  createMeeting(options: MeetingCreationOptions): MeetingDetails {
    const maxLen = options.maxUrlLength ?? DEFAULT_MAX_URL_LENGTH;
    const preferred = this.normalizeHttpsUrl(options.preferredUrl, maxLen);
    if (preferred) {
      return {
        provider: preferred.includes("meet.jit.si") ? "jitsi_meet" : "custom",
        meetingUrl: preferred,
        roomCode: this.extractCode(preferred),
        createdAt: Date.now(),
      };
    }

    const fallback = this.normalizeHttpsUrl(options.circleDefaultUrl, maxLen);
    if (fallback) {
      return {
        provider: fallback.includes("meet.jit.si") ? "jitsi_meet" : "custom",
        meetingUrl: fallback,
        roomCode: this.extractCode(fallback),
        createdAt: Date.now(),
      };
    }

    const roomCode = `tarteel-${crypto.randomBytes(5).toString("hex")}`;
    const cleanBase = this.baseUrl.replace(/\/+$/, "");
    return {
      provider: "jitsi_meet",
      meetingUrl: `${cleanBase}/${roomCode}`,
      roomCode,
      createdAt: Date.now(),
    };
  }

  private normalizeHttpsUrl(raw: string | undefined, maxLen: number): string {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed.startsWith("https://")) return "";
    return trimmed.slice(0, maxLen);
  }

  private extractCode(url: string): string {
    const parts = url.split("/").filter(Boolean);
    return parts[parts.length - 1] ?? "custom";
  }
}

export class MeetingService {
  constructor(
    private readonly provider: MeetingProvider = new JitsiMeetProvider(),
  ) {}

  createForSession(options: MeetingCreationOptions): MeetingDetails {
    return this.provider.createMeeting(options);
  }
}
