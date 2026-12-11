import { translate } from "@/i18n";
import type {
  Circle,
  CircleRequest,
  CircleStatus,
  RequestStatus,
  StatusFilter,
  StatusFilterOption,
} from "@/interfaces/circles/circle.interface";
import type {
  Locale,
  TranslationKey,
} from "@/interfaces/shared/i18n.interface";

export type {
  Circle,
  CircleRequest,
  CircleStatus,
  RequestStatus,
  StatusFilter,
  StatusFilterOption,
};

const tAr = (key: TranslationKey) => translate("ar", key);

export const STATUS_LABEL_KEYS: Record<CircleStatus, TranslationKey> = {
  accepted: "circles.statusAccepted",
  available: "circles.statusAvailable",
  pending: "circles.statusPending",
  rejected: "circles.statusRejected",
  owner: "circles.statusOwner",
  admin: "circles.statusAdmin",
};

export const STATUS_LABELS: Record<CircleStatus, string> = {
  accepted: tAr("circles.statusAccepted"),
  available: tAr("circles.statusAvailable"),
  pending: tAr("circles.statusPending"),
  rejected: tAr("circles.statusRejected"),
  owner: tAr("circles.statusOwner"),
  admin: tAr("circles.statusAdmin"),
};

export const STATUS_FILTERS: StatusFilterOption[] = [
  {
    label: tAr("circles.statusAll"),
    labelKey: "circles.statusAll",
    value: "all",
  },
  {
    label: STATUS_LABELS.accepted,
    labelKey: "circles.statusAccepted",
    value: "accepted",
  },
  {
    label: STATUS_LABELS.available,
    labelKey: "circles.statusAvailable",
    value: "available",
  },
  {
    label: STATUS_LABELS.pending,
    labelKey: "circles.statusPending",
    value: "pending",
  },
];

export const REQUEST_STATUS_LABEL_KEYS: Record<RequestStatus, TranslationKey> = {
  pending: "circles.requestPending",
  accepted: "circles.requestAccepted",
  rejected: "circles.requestRejected",
};

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: tAr("circles.requestPending"),
  accepted: tAr("circles.requestAccepted"),
  rejected: tAr("circles.requestRejected"),
};

export const CIRCLES_TIMEZONE_KEY: TranslationKey = "circles.timezone";
export const CIRCLES_TIMEZONE = tAr(CIRCLES_TIMEZONE_KEY);

export const CIRCLE_CERTIFICATE: {
  title: string;
  titleKey: TranslationKey;
  description: string;
  descriptionKey: TranslationKey;
} = {
  title: tAr("circles.certificateTitle"),
  titleKey: "circles.certificateTitle",
  description: tAr("circles.certificateDescription"),
  descriptionKey: "circles.certificateDescription",
};

export const DAY_NAME_KEYS: TranslationKey[] = [
  "circles.days.sun",
  "circles.days.mon",
  "circles.days.tue",
  "circles.days.wed",
  "circles.days.thu",
  "circles.days.fri",
  "circles.days.sat",
];

export const formatDaysLabel = (
  c: Circle,
  t: (key: TranslationKey) => string,
  separator = " · ",
) => c.meetingDays.map((d) => t(DAY_NAME_KEYS[d])).join(separator);

export const formatDurationLabel = (
  minutes: number,
  t: (key: TranslationKey, params?: Record<string, string | number>) => string,
) =>
  minutes === 60
    ? t("circles.duration.oneHour")
    : minutes === 90
      ? t("circles.duration.hourAndHalf")
      : minutes === 120
        ? t("circles.duration.twoHours")
        : t("circles.duration.minutes", { count: minutes });

export const daysLabel = (c: Circle, locale: Locale = "ar") =>
  c.meetingDays
    .map((d) => translate(locale, DAY_NAME_KEYS[d]))
    .join(translate(locale, "circles.andSeparator"));

function clock(hour: number, minute: number, locale: Locale = "ar") {
  return {
    text: `${hour % 12 || 12}:${String(minute).padStart(2, "0")}`,
    isAm: hour < 12,
    period: translate(locale, hour < 12 ? "circles.period.am" : "circles.period.pm"),
    shortPeriod: translate(
      locale,
      hour < 12 ? "circles.period.amShort" : "circles.period.pmShort",
    ),
  };
}

function endClock(c: Circle, locale: Locale = "ar") {
  const total = c.startHour * 60 + c.startMinute + c.durationMinutes;
  return clock(Math.floor(total / 60) % 24, total % 60, locale);
}

export const startTimeLabel = (c: Circle, locale: Locale = "ar") => {
  const t = clock(c.startHour, c.startMinute, locale);
  return `${t.text} ${t.period}`;
};

export const timeFromToLabel = (c: Circle, locale: Locale = "ar") => {
  const e = endClock(c, locale);
  return translate(locale, "circles.fromTo", {
    start: startTimeLabel(c, locale),
    end: `${e.text} ${e.period}`,
  });
};

export const timeRangeShort = (c: Circle, locale: Locale = "ar") => {
  const s = clock(c.startHour, c.startMinute, locale);
  const e = endClock(c, locale);
  return s.isAm === e.isAm
    ? `${s.text} - ${e.text} ${e.shortPeriod}`
    : `${s.text} ${s.shortPeriod} - ${e.text} ${e.shortPeriod}`;
};

export const scheduleLabel = (c: Circle, locale: Locale = "ar") =>
  `${daysLabel(c, locale)} · ${startTimeLabel(c, locale)}`;

export const scheduleRangeLabel = (c: Circle, locale: Locale = "ar") =>
  `${daysLabel(c, locale)} · ${timeRangeShort(c, locale)}`;

export const durationLabel = (minutes: number, locale: Locale = "ar") =>
  formatDurationLabel(minutes, (k, p) => translate(locale, k, p));

export function nextMeeting(
  c: Circle,
  now = new Date(),
  locale: Locale = "ar",
) {
  for (let offset = 0; offset < 8; offset++) {
    const date = new Date(now);
    date.setDate(now.getDate() + offset);
    if (!c.meetingDays.includes(date.getDay())) continue;

    date.setHours(c.startHour, c.startMinute, 0, 0);
    if (date.getTime() <= now.getTime()) continue;

    const day = date.getDay();
    const dayName = translate(locale, DAY_NAME_KEYS[day]);
    const dayLabel =
      offset === 0
        ? translate(locale, "circles.today")
        : offset === 1
          ? translate(locale, "circles.tomorrow")
          : translate(
              locale,
              day === 5 ? "circles.nextDayFri" : "circles.nextDay",
              { day: dayName },
            );

    return { dayLabel, timeLabel: startTimeLabel(c, locale) };
  }
  return null;
}

/**
 * Circles and requests are loaded exclusively from the backend database (MongoDB).
 * Zero dummy/fake circles or requests are seeded here.
 */
export const CIRCLES: Circle[] = [];

export const SAMPLE_REQUESTS: CircleRequest[] = [];

export const getCircle = (id?: string) => CIRCLES.find((c) => c.id === id);
