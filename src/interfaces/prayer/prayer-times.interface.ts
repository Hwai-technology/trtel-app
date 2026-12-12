import type { PrayerId } from "./adhan.interface";

export type PrayerTimingsMap = Record<PrayerId, string>;

export interface PrayerDayData {
  dateKey: string;
  timings: PrayerTimingsMap;
  hijriDate: string;
  gregorianDate: string;
  timezone: string;
  method: string;
  latitude: number;
  longitude: number;
}

export interface NextPrayerInfo {
  id: PrayerId;
  arabicName: string;
  time24: string;
  time12: string;
  remainingSeconds: number;
  countdownText: string;
  isTomorrow: boolean;
}

export interface SavedLocation {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  countryCode?: string;
  isFallback?: boolean;
}
