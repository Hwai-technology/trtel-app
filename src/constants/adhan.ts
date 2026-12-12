import { translate } from "@/i18n";
import type {
  CalculationMethodOption,
  MuezzinOption,
  NotifiablePrayerId,
  PrayerId,
  PrayerMeta,
} from "@/interfaces/prayer/adhan.interface";
import type { SavedLocation } from "@/interfaces/prayer/prayer-times.interface";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export type {
  CalculationMethodOption,
  MuezzinOption,
  NotifiablePrayerId,
  PrayerId,
  PrayerMeta,
};

const tAr = (key: TranslationKey) => translate("ar", key);

export const PRAYERS_ORDER: PrayerMeta[] = [
  { id: "Fajr", arabicName: tAr("prayer.fajr"), labelKey: "prayer.fajr", notifiable: true },
  { id: "Sunrise", arabicName: tAr("prayer.sunrise"), labelKey: "prayer.sunrise", notifiable: false },
  { id: "Dhuhr", arabicName: tAr("prayer.dhuhr"), labelKey: "prayer.dhuhr", notifiable: true },
  { id: "Asr", arabicName: tAr("prayer.asr"), labelKey: "prayer.asr", notifiable: true },
  { id: "Maghrib", arabicName: tAr("prayer.maghrib"), labelKey: "prayer.maghrib", notifiable: true },
  { id: "Isha", arabicName: tAr("prayer.isha"), labelKey: "prayer.isha", notifiable: true },
];

/**
 * Verified authentic Adhan MP3 recordings (HTTP 200 audio/mpeg),
 * each strictly matching its named mosque or muezzin.
 */
export const MUEZZINS: MuezzinOption[] = [
  {
    id: "makkah",
    name: tAr("prayer.muezzinMakkahName"),
    nameKey: "prayer.muezzinMakkahName",
    subtitle: tAr("prayer.muezzinMakkahSubtitle"),
    subtitleKey: "prayer.muezzinMakkahSubtitle",
    audioUrl:
      "https://raw.githubusercontent.com/abodehq/Athan-MP3/master/Sounds/Athan%20Makkah.mp3",
  },
  {
    id: "madinah",
    name: tAr("prayer.muezzinMadinahName"),
    nameKey: "prayer.muezzinMadinahName",
    subtitle: tAr("prayer.muezzinMadinahSubtitle"),
    subtitleKey: "prayer.muezzinMadinahSubtitle",
    audioUrl:
      "https://archive.org/download/full-madinah.mp3/full-madinah.mp3.mp3",
  },
  {
    id: "aqsa",
    name: tAr("prayer.muezzinAqsaName"),
    nameKey: "prayer.muezzinAqsaName",
    subtitle: tAr("prayer.muezzinAqsaSubtitle"),
    subtitleKey: "prayer.muezzinAqsaSubtitle",
    audioUrl:
      "https://archive.org/download/AzanMagribDomeOfRockFri11.4.14/Azan%20Magrib%20Dome%20of%20Rock%20Fri%2011.4.14.mp3",
  },
  {
    id: "afasy",
    name: tAr("prayer.muezzinAfasyName"),
    nameKey: "prayer.muezzinAfasyName",
    subtitle: tAr("prayer.muezzinAfasySubtitle"),
    subtitleKey: "prayer.muezzinAfasySubtitle",
    audioUrl:
      "https://raw.githubusercontent.com/abodehq/Athan-MP3/master/Sounds/Athan%20Mishary%20Alafasi.mp3",
  },
  {
    id: "abdulbasit",
    name: tAr("prayer.muezzinAbdulBasitName"),
    nameKey: "prayer.muezzinAbdulBasitName",
    subtitle: tAr("prayer.muezzinAbdulBasitSubtitle"),
    subtitleKey: "prayer.muezzinAbdulBasitSubtitle",
    audioUrl:
      "https://raw.githubusercontent.com/abodehq/Athan-MP3/master/Sounds/Athan%20Abed%20Albase6.mp3",
  },
  {
    id: "qatami",
    name: tAr("prayer.muezzinQatamiName"),
    nameKey: "prayer.muezzinQatamiName",
    subtitle: tAr("prayer.muezzinQatamiSubtitle"),
    subtitleKey: "prayer.muezzinQatamiSubtitle",
    audioUrl:
      "https://raw.githubusercontent.com/abodehq/Athan-MP3/master/Sounds/Athan%20Nasser%20Alqatami.mp3",
  },
  {
    id: "egypt",
    name: tAr("prayer.muezzinEgyptName"),
    nameKey: "prayer.muezzinEgyptName",
    subtitle: tAr("prayer.muezzinEgyptSubtitle"),
    subtitleKey: "prayer.muezzinEgyptSubtitle",
    audioUrl:
      "https://raw.githubusercontent.com/abodehq/Athan-MP3/master/Sounds/Athan%20Mohammad%20Ref3at.mp3",
  },
  {
    id: "fajr",
    name: tAr("prayer.muezzinFajrName"),
    nameKey: "prayer.muezzinFajrName",
    subtitle: tAr("prayer.muezzinFajrSubtitle"),
    subtitleKey: "prayer.muezzinFajrSubtitle",
    audioUrl:
      "https://archive.org/download/adhan.notifications/Mishary_Rashid_al_Afasy_Fajr_Adhan.mp3",
  },
];

export const CALCULATION_METHODS: CalculationMethodOption[] = [
  { label: tAr("prayer.methodUmmAlQura"), labelKey: "prayer.methodUmmAlQura", value: "4" },
  { label: tAr("prayer.methodMWL"), labelKey: "prayer.methodMWL", value: "3" },
  { label: tAr("prayer.methodEgyptian"), labelKey: "prayer.methodEgyptian", value: "5" },
  { label: tAr("prayer.methodDiyanet"), labelKey: "prayer.methodDiyanet", value: "13" },
  { label: tAr("prayer.methodISNA"), labelKey: "prayer.methodISNA", value: "2" },
  { label: tAr("prayer.methodKarachi"), labelKey: "prayer.methodKarachi", value: "1" },
];

export const DEFAULT_LOCATION_KEYS: {
  cityKey: TranslationKey;
  countryKey: TranslationKey;
} = {
  cityKey: "prayer.defaultCity",
  countryKey: "prayer.defaultCountry",
};

export const DEFAULT_LOCATION: SavedLocation = {
  latitude: 21.4225,
  longitude: 39.8262,
  city: tAr("prayer.defaultCity"),
  country: tAr("prayer.defaultCountry"),
  isFallback: true,
};
