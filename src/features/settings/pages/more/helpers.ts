import {
  Bell,
  Bookmark,
  BookMarked,
  BookOpen,
  CircleDot,
  ClipboardList,
  Headphones,
  Heart,
  HelpCircle,
  Megaphone,
  NotebookPen,
  ShieldCheck,
  Sparkles,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import type {
  TranslationKey,
  TranslationParams,
} from "@/interfaces/shared/i18n.interface";
import type { NextPrayerInfo } from "@/services/prayerTimes";

export const TAB_BAR_HEIGHT = 72;
export const HERO_BG = "#0B5A4A";
export const SOFT_TEXT = "#B6E2D5";

export type MoreMenuItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon: typeof Bell;
  tint: string;
  color: string;
  badge?: string;
};

export function buildMoreMenuGroups(params: {
  nextPrayer: NextPrayerInfo | null;
  city: string;
  bookmarksCount: number;
  savedCount: number;
  notesCount: number;
  t: (key: TranslationKey, params?: TranslationParams) => string;
  formatDigits: (value: number | string) => string;
}) {
  const {
    nextPrayer,
    city,
    bookmarksCount,
    savedCount,
    notesCount,
    t,
    formatDigits,
  } = params;

  const worshipItems: MoreMenuItem[] = [
    {
      id: "prayer-times",
      title: t("prayer.screenTitle"),
      subtitle: nextPrayer
        ? `${t("prayer.nextBadge")}: ${t(`prayer.${nextPrayer.id.toLowerCase()}` as TranslationKey)} (${nextPrayer.time12})`
        : city,
      href: "/prayer-times",
      icon: Bell,
      tint: "#E3F2ED",
      color: THEME.colors.primary,
    },
    {
      id: "reciters",
      title: t("reciters.title"),
      subtitle: t("more.recitersSubtitle"),
      href: "/reciters",
      icon: Headphones,
      tint: "#E6F4F1",
      color: "#0E7A66",
    },
    {
      id: "sunnah",
      title: t("more.sunnahTitle"),
      subtitle: t("more.sunnahSubtitle"),
      href: "/sunnah",
      icon: BookMarked,
      tint: "#FBF1D9",
      color: "#8A5A24",
    },
    {
      id: "tasbeeh",
      title: t("more.tasbeehTitle"),
      subtitle: t("more.tasbeehSubtitle"),
      href: "/azkar/tasbeeh",
      icon: CircleDot,
      tint: "#FAF0D7",
      color: "#8A6320",
    },
    {
      id: "custom-azkar",
      title: t("more.customAzkarTitle"),
      subtitle: t("more.customAzkarSubtitle"),
      href: "/azkar/custom",
      icon: Sparkles,
      tint: "#F2ECE1",
      color: "#7C5E2D",
    },
  ];

  const libraryItems: MoreMenuItem[] = [
    {
      id: "library",
      title: t("library.title"),
      subtitle: t("library.bookmarksSubtitle"),
      href: "/library",
      icon: BookOpen,
      tint: "#E3F2ED",
      color: THEME.colors.primary,
    },
    {
      id: "bookmarks",
      title: t("library.bookmarks"),
      subtitle: t("library.bookmarksSubtitle"),
      href: "/bookmarks",
      icon: Bookmark,
      tint: "#FBF1D9",
      color: "#8A6320",
      badge: formatDigits(bookmarksCount),
    },
    {
      id: "saved",
      title: t("library.savedVerses"),
      subtitle: t("library.savedVersesSubtitle"),
      href: "/saved",
      icon: Heart,
      tint: "#DCF3EC",
      color: THEME.colors.primary,
      badge: formatDigits(savedCount),
    },
    {
      id: "notes",
      title: t("library.notes"),
      subtitle: t("library.notesSubtitle"),
      href: "/notes",
      icon: NotebookPen,
      tint: "#F2ECE7",
      color: "#8B3A2E",
      badge: formatDigits(notesCount),
    },
    {
      id: "circle-requests",
      title: t("more.circleRequestsTitle"),
      subtitle: t("more.circleRequestsSubtitle"),
      href: "/circle-requests",
      icon: ClipboardList,
      tint: "#EAECE8",
      color: THEME.colors.textSecondary,
    },
  ];

  const adminItems: MoreMenuItem[] = [
    {
      id: "admin",
      title: t("more.adminTitle"),
      subtitle: t("more.adminSubtitle"),
      href: "/admin",
      icon: ShieldCheck,
      tint: "#E3F2ED",
      color: THEME.colors.primary,
    },
    {
      id: "admin-questions",
      title: t("more.adminQuestionsTitle"),
      subtitle: t("more.adminQuestionsSubtitle"),
      href: "/admin/questions",
      icon: HelpCircle,
      tint: "#FAF0D7",
      color: "#8A6320",
    },
    {
      id: "admin-reminders",
      title: t("more.adminRemindersTitle"),
      subtitle: t("more.adminRemindersSubtitle"),
      href: "/admin/reminders",
      icon: Megaphone,
      tint: "#E6F4F1",
      color: "#0E7A66",
    },
  ];

  return { worshipItems, libraryItems, adminItems };
}
