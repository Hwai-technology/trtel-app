import { BookOpen, CircleDot, Sprout, Users } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import type { Bookmark } from "@/context/BookmarksContext";
import { toArabicDigits } from "@/utils/arabic";

export const TAB_BAR_HEIGHT = 72;
export const HERO_BG = "#0B5A4A";
export const SOFT_TEXT = "#B6E2D5";
export const GOLD = "#C9A24D";

export const QUICK_LINKS = [
  {
    id: "quran",
    title: "القرآن الكريم",
    subtitle: "تلاوة وتدبّر",
    href: "/quran",
    icon: BookOpen,
    tint: "#E3F2ED",
    color: THEME.colors.primary,
  },
  {
    id: "azkar",
    title: "الأذكار اليومية",
    subtitle: "الصباح والمساء",
    href: "/azkar",
    icon: Sprout,
    tint: "#FAF0D7",
    color: "#8A6320",
  },
  {
    id: "tasbeeh",
    title: "المسبحة الإلكترونية",
    subtitle: "عدّاد التسبيح",
    href: "/azkar/tasbeeh",
    icon: CircleDot,
    tint: "#E6F4F1",
    color: "#0E7A66",
  },
  {
    id: "circles",
    title: "المقرأة والحلقات",
    subtitle: "حلقات التحفيظ",
    href: "/circles",
    icon: Users,
    tint: "#F2ECE1",
    color: "#7C5E2D",
  },
] as const;

export function getGreetingInfo(now = new Date()) {
  const hour = now.getHours();
  const isMorning = hour >= 4 && hour < 16;
  return {
    isMorning,
    greeting: isMorning ? "صباح الخير والبركة" : "مساء الخير والسكينة",
  };
}

export function getContinueReadingSummary(latestBookmark?: Bookmark) {
  const page = latestBookmark?.page ?? 1;
  const surah = latestBookmark
    ? latestBookmark.surahName.startsWith("سورة")
      ? latestBookmark.surahName
      : `سورة ${latestBookmark.surahName}`
    : "سورة الفاتحة";
  const details = latestBookmark
    ? `آية ${toArabicDigits(latestBookmark.ayahNumber)} · صفحة ${toArabicDigits(latestBookmark.page)} · الجزء ${toArabicDigits(latestBookmark.juz)}`
    : "صفحة ١ · الجزء الأول";

  return { page, surah, details };
}
