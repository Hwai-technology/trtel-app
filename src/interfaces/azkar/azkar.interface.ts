import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export interface Dhikr {
  id: string;
  title: string;
  titleKey?: TranslationKey;
  text: string;
  repeat: number;
  source: string;
  sourceKey?: TranslationKey;
}

export interface AzkarCategory {
  id: string;
  title: string;
  titleKey?: TranslationKey;
  subtitle: string;
  subtitleKey?: TranslationKey;
  group: "daily" | "worship";
  estimatedMinutes?: number;
  dhikrs: Dhikr[];
}

export interface Dua {
  id: string;
  subtitle?: string;
  text: string;
  source: string;
  sourceKey?: TranslationKey;
  repeat?: number;
  context?: string;
  contextKey?: TranslationKey;
}

export interface DuaCollection {
  id: string;
  title: string;
  titleKey?: TranslationKey;
  subtitle: string;
  subtitleKey?: TranslationKey;
  group: "featured" | "mood";
  duas: Dua[];
}

export interface Mood {
  id: string;
  title: string;
  titleKey?: TranslationKey;
  subtitle: string;
  subtitleKey?: TranslationKey;
}

export interface CustomDhikr {
  id: string;
  text: string;
  repeat: number;
  createdAt: number;
}

export interface TasbeehOption {
  id: string;
  text: string;
  target: number;
  group: string;
  groupKey?: TranslationKey;
}
