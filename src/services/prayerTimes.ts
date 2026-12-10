import { PRAYERS_ORDER } from "@/constants/adhan";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import type { Locale } from "@/i18n";
import type { RamadanStatus } from "@/interfaces/prayer/adhan.interface";
import type {
  NextPrayerInfo,
  PrayerDayData,
  PrayerTimingsMap,
} from "@/interfaces/prayer/prayer-times.interface";
import { cachedFetch } from "@/services/apiCache";
import { fetchWithTimeout } from "@/services/networkErrors";
import { toArabicDigits } from "@/utils/arabic";

export type { NextPrayerInfo, PrayerDayData, PrayerTimingsMap };

/** Strips timezone suffixes like "05:12 (+03)" -> "05:12" */
export function cleanTime(raw: string): string {
  const match = raw?.match(/(\d{1,2}):(\d{2})/);
  if (!match) return "00:00";
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

/** Formats "15:30" into locale-aware 12-hour format ("٣:٣٠ م" for ar, "3:30 PM" for en) */
export function formatTime12(time24: string, locale: Locale = "ar"): string {
  const [hStr, mStr] = cleanTime(time24).split(":");
  const h = Number(hStr);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  if (locale === "en") {
    const period = h >= 12 ? "PM" : "AM";
    return `${h12}:${mStr} ${period}`;
  }
  const period = h >= 12 ? "م" : "ص";
  return `${toArabicDigits(h12)}:${toArabicDigits(mStr)} ${period}`;
}

/** @deprecated Use formatTime12(time24, locale) */
export function formatTime12Arabic(time24: string): string {
  return formatTime12(time24, "ar");
}

/** Formats seconds into locale-aware HH:MM:SS countdown */
export function formatCountdown(
  totalSeconds: number,
  locale: Locale = "ar",
): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => {
    const raw = String(n).padStart(2, "0");
    return locale === "en" ? raw : toArabicDigits(raw);
  };
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

/** @deprecated Use formatCountdown(totalSeconds, locale) */
export function formatCountdownArabic(totalSeconds: number): string {
  return formatCountdown(totalSeconds, "ar");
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
  locale: Locale = "ar",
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
        time12: formatTime12(time24, locale),
        remainingSeconds: diffSec,
        countdownText: formatCountdown(diffSec, locale),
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
    time12: formatTime12(fajrTime, locale),
    remainingSeconds: diffSec,
    countdownText: formatCountdown(diffSec, locale),
    isTomorrow: true,
  };
}

/** Shifts an HH:MM time string by deltaMinutes (e.g. -10 for Imsak before Fajr) */
export function shiftTime24(time24: string, deltaMinutes: number): string {
  const [h, m] = cleanTime(time24).split(":").map(Number);
  const total = ((h * 60 + m + deltaMinutes) % 1440 + 1440) % 1440;
  const nh = Math.floor(total / 60);
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

/** Computes today's Ramadan Imsak (Fajr - 10 min), Fajr, and Iftar (Maghrib) countdown */
export function getRamadanStatus(
  timings: PrayerTimingsMap,
  now = new Date(),
  locale: Locale = "ar",
): RamadanStatus {
  const fajr24 = cleanTime(timings.Fajr);
  const imsak24 = shiftTime24(fajr24, -10);
  const maghrib24 = cleanTime(timings.Maghrib);

  const imsakToday = prayerTimeToDate(imsak24, false);
  const fajrToday = prayerTimeToDate(fajr24, false);
  const maghribToday = prayerTimeToDate(maghrib24, false);

  const isFastingHours = now >= fajrToday && now < maghribToday;

  let nextEvent: "iftar" | "imsak" = "iftar";
  let target: Date;

  if (now < imsakToday) {
    nextEvent = "imsak";
    target = imsakToday;
  } else if (now < maghribToday) {
    nextEvent = "iftar";
    target = maghribToday;
  } else {
    nextEvent = "imsak";
    target = prayerTimeToDate(imsak24, true);
  }

  const remainingSeconds = Math.max(
    0,
    Math.floor((target.getTime() - now.getTime()) / 1000),
  );

  return {
    imsakTime12: formatTime12(imsak24, locale),
    fajrTime12: formatTime12(fajr24, locale),
    iftarTime12: formatTime12(maghrib24, locale),
    isFastingHours,
    nextEvent,
    countdownText: formatCountdown(remainingSeconds, locale),
    remainingSeconds,
  };
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Fetches today's prayer timings from Aladhan public API with daily caching & deduplication */
export async function fetchPrayerTimes(
  latitude: number,
  longitude: number,
  method = "4",
  forceRefresh = false,
): Promise<PrayerDayData> {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  const dateParam = `${dd}-${mm}-${yyyy}`;
  const todayKey = `${yyyy}-${mm}-${dd}`;
  const cacheKey = `${STORAGE_KEYS.cache.prayerTimesPrefix}${todayKey}:${latitude.toFixed(2)}:${longitude.toFixed(2)}:${method}`;

  return cachedFetch<PrayerDayData>(
    cacheKey,
    async () => {
      const url = API_ENDPOINTS.aladhan.timingsByDate(
        dateParam,
        latitude,
        longitude,
        method,
      );
      const response = await fetchWithTimeout(url);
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
    },
    { ttlMs: ONE_DAY_MS, forceRefresh },
  );
}
