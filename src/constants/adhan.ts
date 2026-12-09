export type PrayerId = "Fajr" | "Sunrise" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export type NotifiablePrayerId = Exclude<PrayerId, "Sunrise">;

export type PrayerMeta = {
  id: PrayerId;
  arabicName: string;
  notifiable: boolean;
};

export const PRAYERS_ORDER: PrayerMeta[] = [
  { id: "Fajr", arabicName: "الفجر", notifiable: true },
  { id: "Sunrise", arabicName: "الشروق", notifiable: false },
  { id: "Dhuhr", arabicName: "الظهر", notifiable: true },
  { id: "Asr", arabicName: "العصر", notifiable: true },
  { id: "Maghrib", arabicName: "المغرب", notifiable: true },
  { id: "Isha", arabicName: "العشاء", notifiable: true },
];

export type MuezzinOption = {
  id: string;
  name: string;
  subtitle: string;
  audioUrl: string;
};

export const MUEZZINS: MuezzinOption[] = [
  {
    id: "makkah",
    name: "أذان المسجد الحرام",
    subtitle: "مكة المكرمة",
    audioUrl: "https://www.islamcan.com/audio/adhan/azan1.mp3",
  },
  {
    id: "madinah",
    name: "أذان المسجد النبوي",
    subtitle: "المدينة المنورة",
    audioUrl: "https://www.islamcan.com/audio/adhan/azan2.mp3",
  },
  {
    id: "afasy",
    name: "الشيخ مشاري العفاسي",
    subtitle: "أذان بصوت عذب",
    audioUrl: "https://www.islamcan.com/audio/adhan/azan15.mp3",
  },
];

export type CalculationMethodOption = {
  label: string;
  value: string;
};

export const CALCULATION_METHODS: CalculationMethodOption[] = [
  { label: "أم القرى (مكة المكرمة)", value: "4" },
  { label: "رابطة العالم الإسلامي", value: "3" },
  { label: "الهيئة المصرية العامة للمساحة", value: "5" },
  { label: "رئاسة الشؤون الدينية التركية (ديانت)", value: "13" },
  { label: "الجمعية الإسلامية لأمريكا الشمالية (ISNA)", value: "2" },
  { label: "جامعة العلوم الإسلامية بكراتشي", value: "1" },
];

export const DEFAULT_LOCATION = {
  latitude: 21.4225,
  longitude: 39.8262,
  city: "مكة المكرمة",
  country: "المملكة العربية السعودية",
  isFallback: true,
};
