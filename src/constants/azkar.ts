import { translate } from "@/i18n";
import type {
  AzkarCategory,
  Dhikr,
  Dua,
  DuaCollection,
  Mood,
} from "@/interfaces/azkar/azkar.interface";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export type { AzkarCategory, Dhikr, Dua, DuaCollection, Mood };

const tAr = (key: TranslationKey) => translate("ar", key);

// Sacred Arabic Dhikr & Dua script (never translated directly; UI labels use i18n keys)
const HISBI =
  "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ";
const TASBIH = "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ";
const BISMILLAH =
  "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ";
const DUNYA =
  "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ";
const MUQALLIB = "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ";
const YUNUS =
  "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ";
const KAFINI =
  "اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ";
const ILM =
  "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا";
const BARIK =
  "اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ";

const dhikr = (
  id: string,
  titleKey: TranslationKey,
  text: string,
  repeat: number,
): Dhikr => ({
  id,
  title: tAr(titleKey),
  text,
  repeat,
  source: tAr("azkar.sampleSource"),
});

const dua = (
  id: string,
  text: string,
  options: {
    subtitleKey?: TranslationKey;
    sourceKey?: TranslationKey;
    repeat?: number;
    contextKey?: TranslationKey;
  } = {},
): Dua => ({
  id,
  text,
  subtitle: options.subtitleKey ? tAr(options.subtitleKey) : undefined,
  source: tAr(options.sourceKey ?? "azkar.sampleSource"),
  repeat: options.repeat,
  context: options.contextKey ? tAr(options.contextKey) : undefined,
});

export const AZKAR_CATEGORIES: AzkarCategory[] = [
  {
    id: "morning",
    title: tAr("azkar.categories.morningTitle"),
    titleKey: "azkar.categories.morningTitle",
    subtitle: tAr("azkar.categories.morningSubtitle"),
    subtitleKey: "azkar.categories.morningSubtitle",
    group: "daily",
    estimatedMinutes: 5,
    dhikrs: [
      dhikr("morning-1", "azkar.dhikrTitles.hisbi", HISBI, 7),
      dhikr("morning-2", "azkar.dhikrTitles.tasbih", TASBIH, 100),
      dhikr("morning-3", "azkar.dhikrTitles.protection", BISMILLAH, 3),
    ],
  },
  {
    id: "evening",
    title: tAr("azkar.categories.eveningTitle"),
    titleKey: "azkar.categories.eveningTitle",
    subtitle: tAr("azkar.categories.eveningSubtitle"),
    subtitleKey: "azkar.categories.eveningSubtitle",
    group: "daily",
    dhikrs: [dhikr("evening-1", "azkar.dhikrTitles.protection", BISMILLAH, 3)],
  },
  {
    id: "sleep",
    title: tAr("azkar.categories.sleepTitle"),
    titleKey: "azkar.categories.sleepTitle",
    subtitle: tAr("azkar.categories.sleepSubtitle"),
    subtitleKey: "azkar.categories.sleepSubtitle",
    group: "daily",
    dhikrs: [],
  },
  {
    id: "mosque",
    title: tAr("azkar.categories.mosqueTitle"),
    titleKey: "azkar.categories.mosqueTitle",
    subtitle: tAr("azkar.categories.mosqueSubtitle"),
    subtitleKey: "azkar.categories.mosqueSubtitle",
    group: "worship",
    dhikrs: [],
  },
  {
    id: "fasting",
    title: tAr("azkar.categories.fastingTitle"),
    titleKey: "azkar.categories.fastingTitle",
    subtitle: tAr("azkar.categories.fastingSubtitle"),
    subtitleKey: "azkar.categories.fastingSubtitle",
    group: "worship",
    dhikrs: [],
  },
  {
    id: "after-prayer",
    title: tAr("azkar.categories.afterPrayerTitle"),
    titleKey: "azkar.categories.afterPrayerTitle",
    subtitle: tAr("azkar.categories.afterPrayerSubtitle"),
    subtitleKey: "azkar.categories.afterPrayerSubtitle",
    group: "worship",
    dhikrs: [],
  },
  {
    id: "wudu",
    title: tAr("azkar.categories.wuduTitle"),
    titleKey: "azkar.categories.wuduTitle",
    subtitle: tAr("azkar.categories.wuduSubtitle"),
    subtitleKey: "azkar.categories.wuduSubtitle",
    group: "worship",
    dhikrs: [],
  },
];

export const DUA_COLLECTIONS: DuaCollection[] = [
  {
    id: "quran",
    title: tAr("azkar.collections.quranTitle"),
    titleKey: "azkar.collections.quranTitle",
    subtitle: tAr("azkar.collections.quranSubtitle"),
    subtitleKey: "azkar.collections.quranSubtitle",
    group: "featured",
    duas: [
      dua("quran-1", DUNYA, {
        subtitleKey: "azkar.duaMeta.dunyaSubtitle",
        sourceKey: "azkar.duaMeta.dunyaSource",
      }),
      dua("quran-2", YUNUS, {
        subtitleKey: "azkar.duaMeta.yunusSubtitle",
        sourceKey: "azkar.duaMeta.yunusSource",
      }),
    ],
  },
  {
    id: "sunnah",
    title: tAr("azkar.collections.sunnahTitle"),
    titleKey: "azkar.collections.sunnahTitle",
    subtitle: tAr("azkar.collections.sunnahSubtitle"),
    subtitleKey: "azkar.collections.sunnahSubtitle",
    group: "featured",
    duas: [
      dua("sunnah-1", MUQALLIB, {
        subtitleKey: "azkar.duaMeta.muqallibSubtitle",
        sourceKey: "azkar.duaMeta.muqallibSource",
      }),
    ],
  },
  {
    id: "relief",
    title: tAr("azkar.collections.reliefTitle"),
    titleKey: "azkar.collections.reliefTitle",
    subtitle: tAr("azkar.collections.reliefSubtitle"),
    subtitleKey: "azkar.collections.reliefSubtitle",
    group: "featured",
    duas: [
      dua("relief-1", YUNUS, {
        subtitleKey: "azkar.duaMeta.yunusSubtitle",
        sourceKey: "azkar.duaMeta.yunusReliefSource",
      }),
    ],
  },
  {
    id: "rizq",
    title: tAr("azkar.collections.rizqTitle"),
    titleKey: "azkar.collections.rizqTitle",
    subtitle: tAr("azkar.collections.rizqSubtitle"),
    subtitleKey: "azkar.collections.rizqSubtitle",
    group: "featured",
    duas: [
      dua("rizq-1", KAFINI, {
        subtitleKey: "azkar.duaMeta.kafiniSubtitle",
        sourceKey: "azkar.duaMeta.kafiniSource",
        repeat: 3,
        contextKey: "azkar.sampleContext",
      }),
      dua("rizq-2", ILM, { subtitleKey: "azkar.duaMeta.ilmSubtitle" }),
      dua("rizq-3", BARIK, { subtitleKey: "azkar.duaMeta.barikSubtitle" }),
      dua("rizq-4", DUNYA, {
        subtitleKey: "azkar.duaMeta.dunyaSubtitle",
        sourceKey: "azkar.duaMeta.dunyaSource",
      }),
    ],
  },
  {
    id: "tranquility",
    title: tAr("azkar.collections.tranquilityTitle"),
    titleKey: "azkar.collections.tranquilityTitle",
    subtitle: tAr("azkar.collections.tranquilitySubtitle"),
    subtitleKey: "azkar.collections.tranquilitySubtitle",
    group: "mood",
    duas: [dua("tranquility-1", DUNYA)],
  },
  {
    id: "grief",
    title: tAr("azkar.collections.griefTitle"),
    titleKey: "azkar.collections.griefTitle",
    subtitle: tAr("azkar.collections.griefSubtitle"),
    subtitleKey: "azkar.collections.griefSubtitle",
    group: "mood",
    duas: [dua("grief-1", YUNUS)],
  },
  {
    id: "anxiety",
    title: tAr("azkar.collections.anxietyTitle"),
    titleKey: "azkar.collections.anxietyTitle",
    subtitle: tAr("azkar.collections.anxietySubtitle"),
    subtitleKey: "azkar.collections.anxietySubtitle",
    group: "mood",
    duas: [dua("anxiety-1", MUQALLIB)],
  },
  {
    id: "fear",
    title: tAr("azkar.collections.fearTitle"),
    titleKey: "azkar.collections.fearTitle",
    subtitle: tAr("azkar.collections.fearSubtitle"),
    subtitleKey: "azkar.collections.fearSubtitle",
    group: "mood",
    duas: [dua("fear-1", HISBI)],
  },
  {
    id: "gratitude",
    title: tAr("azkar.collections.gratitudeTitle"),
    titleKey: "azkar.collections.gratitudeTitle",
    subtitle: tAr("azkar.collections.gratitudeSubtitle"),
    subtitleKey: "azkar.collections.gratitudeSubtitle",
    group: "mood",
    duas: [dua("gratitude-1", KAFINI)],
  },
];

export const MOODS: Mood[] = [
  {
    id: "tranquility",
    title: tAr("azkar.collections.tranquilityTitle"),
    titleKey: "azkar.collections.tranquilityTitle",
    subtitle: tAr("azkar.collections.tranquilitySubtitle"),
    subtitleKey: "azkar.collections.tranquilitySubtitle",
  },
  {
    id: "grief",
    title: tAr("azkar.collections.griefTitle"),
    titleKey: "azkar.collections.griefTitle",
    subtitle: tAr("azkar.collections.griefSubtitle"),
    subtitleKey: "azkar.collections.griefSubtitle",
  },
  {
    id: "anxiety",
    title: tAr("azkar.collections.anxietyTitle"),
    titleKey: "azkar.collections.anxietyTitle",
    subtitle: tAr("azkar.collections.anxietySubtitle"),
    subtitleKey: "azkar.collections.anxietySubtitle",
  },
  {
    id: "fear",
    title: tAr("azkar.collections.fearTitle"),
    titleKey: "azkar.collections.fearTitle",
    subtitle: tAr("azkar.collections.fearSubtitle"),
    subtitleKey: "azkar.collections.fearSubtitle",
  },
];

export const getCategory = (id?: string) =>
  AZKAR_CATEGORIES.find((c) => c.id === id);

export const getCollection = (id?: string) =>
  DUA_COLLECTIONS.find((c) => c.id === id);

export const getDua = (id?: string) =>
  DUA_COLLECTIONS.flatMap((c) => c.duas).find((d) => d.id === id);

export const getCollectionOfDua = (duaId?: string) =>
  DUA_COLLECTIONS.find((c) => c.duas.some((d) => d.id === duaId));

export const CUSTOM_AZKAR_QUOTE =
  "«فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ»";
