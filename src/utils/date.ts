import type { Locale } from "@/i18n";
import { toArabicDigits } from "./arabic";

function formatTime(date: Date, locale: Locale = "ar") {
  const hours24 = date.getHours();
  const hours12 = String(hours24 % 12 || 12).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  if (locale === "en") {
    const period = hours24 >= 12 ? "PM" : "AM";
    return `${hours12}:${minutes} ${period}`;
  }
  const period = hours24 >= 12 ? "م" : "ص";
  return `${toArabicDigits(hours12)}:${toArabicDigits(minutes)} ${period}`;
}

function formatHijriDate(date: Date, locale: Locale = "ar") {
  if (locale === "en") {
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
      .format(date)
      .replace(/\s*هـ$/, "");
  } catch {
    return toArabicDigits(date.toLocaleDateString("en-GB"));
  }
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatNoteDate(timestamp: number, locale: Locale = "ar") {
  const date = new Date(timestamp);
  const now = new Date();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (locale === "en") {
    if (isSameDay(date, now)) return `Today, ${formatTime(date, "en")}`;
    if (isSameDay(date, yesterday)) return `Yesterday, ${formatTime(date, "en")}`;
    return formatHijriDate(date, "en");
  }

  if (isSameDay(date, now)) return `اليوم، ${formatTime(date, "ar")}`;
  if (isSameDay(date, yesterday)) return `أمس، ${formatTime(date, "ar")}`;
  return formatHijriDate(date, "ar");
}

const WEEKDAYS_AR = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

const WEEKDAYS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function formatRelativeDate(timestamp: number, locale: Locale = "ar") {
  const date = new Date(timestamp);
  const days = Math.round(
    (startOfDay(new Date()).getTime() - startOfDay(date).getTime()) / 86400000,
  );

  if (locale === "en") {
    if (days <= 0) return `Today ${formatTime(date, "en")}`;
    if (days === 1) return "Yesterday";
    if (days < 7) return `Last ${WEEKDAYS_EN[date.getDay()]}`;
    if (days < 14) return "1 week ago";
    if (days < 21) return "2 weeks ago";
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    return formatHijriDate(date, "en");
  }

  if (days <= 0) return `اليوم ${formatTime(date, "ar")}`;
  if (days === 1) return "أمس";
  if (days < 7) {
    const day = date.getDay();
    return `${WEEKDAYS_AR[day]} ${day === 5 ? "الماضية" : "الماضي"}`;
  }
  if (days < 14) return "منذ أسبوع";
  if (days < 21) return "منذ أسبوعين";
  if (days < 30) return `منذ ${toArabicDigits(Math.floor(days / 7))} أسابيع`;
  return formatHijriDate(date, "ar");
}

export function dateKey(value: Date | number = new Date()) {
  const date = new Date(value);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

const GREGORIAN_MONTHS_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

const GREGORIAN_MONTHS_EN = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function formatGregorianDate(timestamp: number, locale: Locale = "ar") {
  const date = new Date(timestamp);
  if (locale === "en") {
    return `${date.getDate()} ${GREGORIAN_MONTHS_EN[date.getMonth()]} ${date.getFullYear()}`;
  }
  return `${date.getDate()} ${GREGORIAN_MONTHS_AR[date.getMonth()]} ${date.getFullYear()}`;
}