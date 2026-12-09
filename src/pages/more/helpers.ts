import {
  Bell,
  Bookmark,
  BookOpen,
  CircleDot,
  ClipboardList,
  Headphones,
  Heart,
  NotebookPen,
  ShieldCheck,
  Sparkles,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import type { NextPrayerInfo } from "@/services/prayerTimes";
import { toArabicDigits } from "@/utils/arabic";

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
}) {
  const { nextPrayer, city, bookmarksCount, savedCount, notesCount } = params;

  const worshipItems: MoreMenuItem[] = [
    {
      id: "prayer-times",
      title: "أوقات الصلاة والأذان",
      subtitle: nextPrayer
        ? `القادمة: ${nextPrayer.arabicName} (${nextPrayer.time12})`
        : `حسب موقعك · ${city}`,
      href: "/prayer-times",
      icon: Bell,
      tint: "#E3F2ED",
      color: THEME.colors.primary,
    },
    {
      id: "reciters",
      title: "قرّاء القرآن والتلاوات",
      subtitle: "الاستماع، حفظ التسجيلات، والتنزيل بدون إنترنت",
      href: "/reciters",
      icon: Headphones,
      tint: "#E6F4F1",
      color: "#0E7A66",
    },
    {
      id: "tasbeeh",
      title: "المسبحة الإلكترونية",
      subtitle: "عدّاد التسبيح والاستغفار",
      href: "/azkar/tasbeeh",
      icon: CircleDot,
      tint: "#FAF0D7",
      color: "#8A6320",
    },
    {
      id: "custom-azkar",
      title: "أذكاري الخاصة",
      subtitle: "إضافة وإدارة أذكارك المفضلة",
      href: "/azkar/custom",
      icon: Sparkles,
      tint: "#F2ECE1",
      color: "#7C5E2D",
    },
  ];

  const libraryItems: MoreMenuItem[] = [
    {
      id: "library",
      title: "مكتبتي القرآنية",
      subtitle: "العلامات والآيات والملاحظات",
      href: "/library",
      icon: BookOpen,
      tint: "#E3F2ED",
      color: THEME.colors.primary,
    },
    {
      id: "bookmarks",
      title: "العلامات المرجعية",
      subtitle: "مواضع التلاوة المحفوظة",
      href: "/bookmarks",
      icon: Bookmark,
      tint: "#FBF1D9",
      color: "#8A6320",
      badge: toArabicDigits(bookmarksCount),
    },
    {
      id: "saved",
      title: "الآيات المحفوظة",
      subtitle: "مجموعة آياتك المفضلة",
      href: "/saved",
      icon: Heart,
      tint: "#DCF3EC",
      color: THEME.colors.primary,
      badge: toArabicDigits(savedCount),
    },
    {
      id: "notes",
      title: "ملاحظاتي وتدبّري",
      subtitle: "خواطر وتدبّرات حول الآيات",
      href: "/notes",
      icon: NotebookPen,
      tint: "#F2ECE7",
      color: "#8B3A2E",
      badge: toArabicDigits(notesCount),
    },
    {
      id: "circle-requests",
      title: "طلبات حلقات المقرأة",
      subtitle: "متابعة حالة طلبات الانضمام",
      href: "/circle-requests",
      icon: ClipboardList,
      tint: "#EAECE8",
      color: THEME.colors.textSecondary,
    },
  ];

  const adminItems: MoreMenuItem[] = [
    {
      id: "admin",
      title: "لوحة تحكم الإدارة (الأدمن)",
      subtitle: "عرض كل الحلقات والمعلمين وعدد الطلاب وحالة التشغيل",
      href: "/admin",
      icon: ShieldCheck,
      tint: "#E3F2ED",
      color: THEME.colors.primary,
    },
  ];

  return { worshipItems, libraryItems, adminItems };
}
