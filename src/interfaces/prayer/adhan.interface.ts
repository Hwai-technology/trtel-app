import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export type PrayerId = "Fajr" | "Sunrise" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export type NotifiablePrayerId = Exclude<PrayerId, "Sunrise">;

export interface PrayerMeta {
  id: PrayerId;
  arabicName: string;
  labelKey: TranslationKey;
  notifiable: boolean;
}

export interface MuezzinOption {
  id: string;
  name: string;
  nameKey: TranslationKey;
  subtitle: string;
  subtitleKey: TranslationKey;
  audioUrl: string;
}

export interface CalculationMethodOption {
  label: string;
  labelKey: TranslationKey;
  value: string;
}

export interface PrayerPrefs {
  method: string;
  muezzinId: string;
  notifications: Record<NotifiablePrayerId, boolean>;
  ramadanMode?: boolean;
  autoPlayAdhan?: boolean;
}

export interface RamadanStatus {
  imsakTime12: string;
  fajrTime12: string;
  iftarTime12: string;
  isFastingHours: boolean;
  nextEvent: "iftar" | "imsak";
  countdownText: string;
  remainingSeconds: number;
}

export interface ActivePrayerAlert {
  prayerId: NotifiablePrayerId;
  time12: string;
  isTest?: boolean;
}
