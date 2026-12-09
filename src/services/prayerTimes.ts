import {
  PRAYERS_ORDER,
  type PrayerId,
} from "@/constants/adhan";
import { toArabicDigits } from "@/utils/arabic";

export type PrayerTimingsMap = Record<PrayerId, string>;

export type PrayerDayData = {
  dateKey: string;
  timings: PrayerTimingsMap;
  hijriDate: string;
  gregorianDate: string;
  timezone: string;
  method: string;
  latitude: number;
  longitude: number;
};

export type NextPrayerInfo = {
  id: PrayerId;
  arabicName: string;
  time24: string;
  time12: string;
  remainingSeconds: number;
  countdownText: string;
  isTomorrow: boolean;
};

/** Strips timezone suffixes like "05:12 (+03)" -> "05:12" */
export function cleanTime(raw: string): string {
  const match = raw?.match(/(\d{1,2}):(\d{2})/);
  if (!match) return "00:00";
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

/** Formats "15:30" into Arabic 12-hour format "٣:٣٠ م" */
export function formatTime12Arabic(time24: string): string {
  const [hStr, mStr] = cleanTime(time24).split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "م" : "ص";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${toArabicDigits(h12)}:${toArabicDigits(mStr)} ${period}`;
}

/** Formats seconds into Arabic HH:MM:SS countdown */
export function formatCountdownArabic(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => toArabicDigits(String(n).padStart(2, "0"));
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

/** Returns Date object for a given HH:MM on today (or tomorrow if addDay=true) */
export function prayerTimeToDate(time24: string, addDay = false): Date {
  const [h, m] = cleanTime(time24).split(":").map(Number);
  const d = new Date();
  if (addDay) {
    d.setDate(d.getDate() + 1);
  }
  d.setHours(h, m, 0, 0);
  return d;
}

/** Computes the next upcoming prayer and remaining countdown */
export function getNextPrayer(
  timings: PrayerTimingsMap,
  now = new Date(),
): NextPrayerInfo {
  for (const prayer of PRAYERS_ORDER) {
    const time24 = cleanTime(timings[prayer.id]);
    const target = prayerTimeToDate(time24, false);
    const diffSec = Math.floor((target.getTime() - now.getTime()) / 1000);
    if (diffSec > 0) {
      return {
        id: prayer.id,
        arabicName: prayer.arabicName,
        time24,
        time12: formatTime12Arabic(time24),
        remainingSeconds: diffSec,
        countdownText: formatCountdownArabic(diffSec),
        isTomorrow: false,
      };
    }
  }

  // After Isha: next prayer is tomorrow's Fajr
  const fajrTime = cleanTime(timings.Fajr);
  const tomorrowFajr = prayerTimeToDate(fajrTime, true);
  const diffSec = Math.max(
    0,
    Math.floor((tomorrowFajr.getTime() - now.getTime()) / 1000),
  );

  return {
    id: "Fajr",
    arabicName: "الفجر",
    time24: fajrTime,
    time12: formatTime12Arabic(fajrTime),
    remainingSeconds: diffSec,
    countdownText: formatCountdownArabic(diffSec),
    isTomorrow: true,
  };
}

/** Fetches today's prayer timings from Aladhan public API */
export async function fetchPrayerTimes(
  latitude: number,
  longitude: number,
  method = "4",
): Promise<PrayerDayData> {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  const dateParam = `${dd}-${mm}-${yyyy}`;
  const todayKey = `${yyyy}-${mm}-${dd}`;

  const url = `https://api.aladhan.com/v1/timings/${dateParam}?latitude=${latitude}&longitude=${longitude}&method=${method}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Aladhan API error: ${response.status}`);
  }

  const json = await response.json();
  const data = json?.data;
  if (!data?.timings) {
    throw new Error("Invalid prayer times response");
  }

  const raw = data.timings;
  const timings: PrayerTimingsMap = {
    Fajr: cleanTime(raw.Fajr),
    Sunrise: cleanTime(raw.Sunrise),
    Dhuhr: cleanTime(raw.Dhuhr),
    Asr: cleanTime(raw.Asr),
    Maghrib: cleanTime(raw.Maghrib),
    Isha: cleanTime(raw.Isha),
  };

  const hijri = data.date?.hijri;
  const hijriDate = hijri
    ? `${toArabicDigits(hijri.day)} ${hijri.month?.ar ?? ""} ${toArabicDigits(hijri.year)} هـ`
    : "";

  const gregorian = data.date?.gregorian;
  const gregorianDate = gregorian
    ? `${toArabicDigits(gregorian.day)} / ${toArabicDigits(gregorian.month?.number ?? mm)} / ${toArabicDigits(gregorian.year)} م`
    : `${toArabicDigits(dd)} / ${toArabicDigits(mm)} / ${toArabicDigits(yyyy)} م`;

  return {
    dateKey: todayKey,
    timings,
    hijriDate,
    gregorianDate,
    timezone: data.meta?.timezone ?? "",
    method,
    latitude,
    longitude,
  };
}
