import { Moon, Sun, Sunrise, Sunset } from "lucide-react-native";

import type { PrayerId } from "@/constants/adhan";

export const HERO_BG = "#0B5A4A";
export const SOFT_TEXT = "#B6E2D5";
export const GOLD = "#C9A24D";

export const PRAYER_ICON: Record<PrayerId, typeof Sun> = {
  Fajr: Sunrise,
  Sunrise: Sun,
  Dhuhr: Sun,
  Asr: Sun,
  Maghrib: Sunset,
  Isha: Moon,
};

export function formatLocationLabel(city: string, country?: string) {
  return country ? `${city}، ${country}` : city;
}
