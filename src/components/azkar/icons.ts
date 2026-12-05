import {
  Sun,
  Sunset,
  Moon,
  Building2,
  Droplet,
  Clock,
  BookOpen,
  Sparkles,
  HandHeart,
  Coins,
  type LucideIcon,
} from "lucide-react-native";

import { THEME } from "../../constants/theme";

// رقم القسم ← أيقونته
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  morning: Sun,
  evening: Sunset,
  sleep: Moon,
  mosque: Building2,
  fasting: Moon,
  "after-prayer": Clock,
  wudu: Droplet,
};

// رقم المجموعة ← أيقونتها وألوانها
export const COLLECTION_STYLES: Record<
  string,
  { icon: LucideIcon; tint: string; color: string }
> = {
  quran: { icon: BookOpen, tint: "#F7E4B8", color: "#8A5A24" },
  sunnah: { icon: Sparkles, tint: "#D8F3EA", color: THEME.colors.primary },
  relief: { icon: HandHeart, tint: "#F7E4B8", color: "#8A5A24" },
  rizq: { icon: Coins, tint: "#D8F3EA", color: THEME.colors.primary },
};