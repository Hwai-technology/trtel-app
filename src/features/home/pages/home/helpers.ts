import { BookOpen, CircleDot, Sprout, Users } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import type { Bookmark } from "@/context/BookmarksContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export const TAB_BAR_HEIGHT = 72;
export const HERO_BG = "#0B5A4A";
export const SOFT_TEXT = "#B6E2D5";
export const GOLD = "#C9A24D";

export const QUICK_LINKS = [
  {
    id: "quran",
    titleKey: "home.cardQuranTitle" as TranslationKey,
    subtitleKey: "home.cardQuranSubtitle" as TranslationKey,
    href: "/quran",
    icon: BookOpen,
    tint: "#E3F2ED",
    color: THEME.colors.primary,
  },
  {
    id: "azkar",
    titleKey: "home.cardAzkarTitle" as TranslationKey,
    subtitleKey: "home.cardAzkarSubtitle" as TranslationKey,
    href: "/azkar",
    icon: Sprout,
    tint: "#FAF0D7",
    color: "#8A6320",
  },
  {
    id: "tasbeeh",
    titleKey: "home.cardTasbeehTitle" as TranslationKey,
    subtitleKey: "home.cardTasbeehSubtitle" as TranslationKey,
    href: "/azkar/tasbeeh",
    icon: CircleDot,
    tint: "#E6F4F1",
    color: "#0E7A66",
  },
  {
    id: "circles",
    titleKey: "home.cardCirclesTitle" as TranslationKey,
    subtitleKey: "home.cardCirclesSubtitle" as TranslationKey,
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
    greetingKey: (isMorning
      ? "home.greetingMorning"
      : "home.greetingEvening") as TranslationKey,
  };
}

export function getContinueReadingSummary(
  latestBookmark: Bookmark | undefined,
  t: (key: TranslationKey, params?: Record<string, string | number>) => string,
  formatDigits: (value: number | string) => string,
) {
  const page = latestBookmark?.page ?? 1;
  const surah = latestBookmark
    ? latestBookmark.surahName.startsWith("سورة")
      ? latestBookmark.surahName
      : t("quran.surahPrefix", { name: latestBookmark.surahName })
    : t("quran.surahPrefix", { name: "الفاتحة" });
  const details = latestBookmark
    ? t("home.readingMeta", {
        ayah: formatDigits(latestBookmark.ayahNumber),
        page: formatDigits(latestBookmark.page),
        juz: formatDigits(latestBookmark.juz),
      })
    : t("home.defaultReadingMeta");

  return { page, surah, details };
}
