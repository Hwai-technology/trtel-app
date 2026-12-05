export type Dhikr = {
  id: string;
  title: string; // اسم قصير (يظهر بـ "موضع القراءة الحالي")
  text: string;
  repeat: number;
  source: string;
};

export type AzkarCategory = {
  id: string;
  title: string;
  subtitle: string;
  group: "daily" | "worship";
  estimatedMinutes?: number;
  dhikrs: Dhikr[];
};

export type Dua = {
  id: string;
  subtitle?: string;
  text: string;
  source: string;
  repeat?: number; // ← جديد: التكرار المأثور
  context?: string;
};

export type DuaCollection = {
  id: string;
  title: string;
  subtitle: string;
  group: "featured" | "mood";
  duas: Dua[];
};

export type Mood = {
  id: string; // نفس id مجموعة الأدعية
  title: string;
  subtitle: string;
};

// ⚠️ بيانات تجريبية لتجربة التنقل والشكل فقط.
// النصوص والمصادر الحقيقية لازم تيجي من مصدر موثوق ومراجَع.
const SAMPLE_SOURCE = " تجريبي";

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
  title: string,
  text: string,
  repeat: number,
): Dhikr => ({
  id,
  title,
  text,
  repeat,
  source: SAMPLE_SOURCE,
});

const dua = (
  id: string,
  text: string,
  options: {
    subtitle?: string;
    source?: string;
    repeat?: number;
    context?: string;
  } = {},
): Dua => ({
  id,
  text,
  subtitle: options.subtitle,
  source: options.source ?? SAMPLE_SOURCE,
  repeat: options.repeat,
  context: options.context,
});

export const AZKAR_CATEGORIES: AzkarCategory[] = [
  {
    id: "morning",
    title: "أذكار الصباح",
    subtitle: "قراءة الورد اليومي المستمر",
    group: "daily",
    estimatedMinutes: 5,
    dhikrs: [
      dhikr("morning-1", "حسبي الله", HISBI, 7),
      dhikr("morning-2", "التسبيح", TASBIH, 100),
      dhikr("morning-3", "الحفظ من الضرر", BISMILLAH, 3),
    ],
  },
  {
    id: "evening",
    title: "أذكار المساء",
    subtitle: "قراءة الورد اليومي المستمر",
    group: "daily",
    dhikrs: [dhikr("evening-1", "الحفظ من الضرر", BISMILLAH, 3)],
  },
  {
    id: "sleep",
    title: "النوم واليقظة",
    subtitle: "أذكار النوم والاستيقاظ",
    group: "daily",
    dhikrs: [],
  },

  {
    id: "mosque",
    title: "المسجد",
    subtitle: "دخول وخروج",
    group: "worship",
    dhikrs: [],
  },
  {
    id: "fasting",
    title: "الصيام والإفطار",
    subtitle: "عند الفطر والسحور",
    group: "worship",
    dhikrs: [],
  },
  {
    id: "after-prayer",
    title: "بعد الصلاة",
    subtitle: "التسبيح والتهليل",
    group: "worship",
    dhikrs: [],
  },
  {
    id: "wudu",
    title: "الوضوء والطهارة",
    subtitle: "قبل وبعد الوضوء",
    group: "worship",
    dhikrs: [],
  },
];

export const DUA_COLLECTIONS: DuaCollection[] = [
  // المميّزة (قسم "الأدعية المأثورة والجامعة")
  {
    id: "quran",
    title: "أدعية القرآن الكريم",
    subtitle: "دعوات القرآن الخالدة",
    group: "featured",
    duas: [
      dua("quran-1", DUNYA, {
        subtitle: "جمع خيري الدنيا والآخرة",
        source: "سورة البقرة: ٢٠١",
      }),
      dua("quran-2", YUNUS, {
        subtitle: "دعاء الكرب",
        source: "سورة الأنبياء: ٨٧",
      }),
    ],
  },
  {
    id: "sunnah",
    title: "أدعية السنة النبوية الشريفة",
    subtitle: "من جوامع الكلم النبوي",
    group: "featured",
    duas: [
      dua("sunnah-1", MUQALLIB, {
        subtitle: "الثبات على الدين",
        source: "رواه الترمذي وأحمد",
      }),
    ],
  },
  {
    id: "relief",
    title: "أدعية تفريج الكرب والهم",
    subtitle: "لكل ضيق مخرج",
    group: "featured",
    duas: [
      dua("relief-1", YUNUS, {
        subtitle: "دعاء الكرب",
        source: "دعوة ذي النون عليه السلام",
      }),
    ],
  },
  {
    id: "rizq",
    title: "أدعية الرزق والبركة",
    subtitle: "سعة الرزق وبركته",
    group: "featured",
    duas: [
      dua("rizq-1", KAFINI, {
        subtitle: "الاستغناء بالحلال عن الحرام",
        source: "جامع الترمذي",
        repeat: 3, // تجريبي
        context: "سطر توضيحي تجريبي",
      }),
      dua("rizq-2", ILM, { subtitle: "سؤال العلم والرزق والعمل" }),
      dua("rizq-3", BARIK, { subtitle: "البركة فيما رزق الله" }),
      dua("rizq-4", DUNYA, {
        subtitle: "جمع خيري الدنيا والآخرة",
        source: "سورة البقرة: ٢٠١",
      }),
    ],
  },

  // مجموعات المشاعر ("بماذا تشعر اليوم؟")
  {
    id: "tranquility",
    title: "الطمأنينة والسكينة",
    subtitle: "دعاء الشكر ودوام الثبات",
    group: "mood",
    duas: [dua("tranquility-1", DUNYA)],
  },
  {
    id: "grief",
    title: "الحزن وضيق الصدر",
    subtitle: "تفريج الكرب وانشراح الفؤاد",
    group: "mood",
    duas: [dua("grief-1", YUNUS)],
  },
  {
    id: "anxiety",
    title: "القلق والشتات",
    subtitle: "راحة البال واليقين الصادق",
    group: "mood",
    duas: [dua("anxiety-1", MUQALLIB)],
  },
  {
    id: "fear",
    title: "الخوف والتردد",
    subtitle: "الحفظ، القوة، وعقد العزم",
    group: "mood",
    duas: [dua("fear-1", HISBI)],
  },
  {
    id: "gratitude",
    title: "الشكر والفرج المستبشر",
    subtitle: "أدعية الحمد والمزيد من فضل الله وعطاياه",
    group: "mood",
    duas: [dua("gratitude-1", KAFINI)],
  },
];

// ترتيبهم: الأول عاليمين
export const MOODS: Mood[] = [
  {
    id: "tranquility",
    title: "الطمأنينة والسكينة",
    subtitle: "دعاء الشكر ودوام الثبات",
  },
  {
    id: "grief",
    title: "الحزن وضيق الصدر",
    subtitle: "تفريج الكرب وانشراح الفؤاد",
  },
  {
    id: "anxiety",
    title: "القلق والشتات",
    subtitle: "راحة البال واليقين الصادق",
  },
  { id: "fear", title: "الخوف والتردد", subtitle: "الحفظ، القوة، وعقد العزم" },
];

export const getCategory = (id?: string) =>
  AZKAR_CATEGORIES.find((c) => c.id === id);

export const getCollection = (id?: string) =>
  DUA_COLLECTIONS.find((c) => c.id === id);

export const getDua = (id?: string) =>
  DUA_COLLECTIONS.flatMap((c) => c.duas).find((d) => d.id === id);
// بتجيب المجموعة اللي فيها هالدعاء
export const getCollectionOfDua = (duaId?: string) =>
  DUA_COLLECTIONS.find((c) => c.duas.some((d) => d.id === duaId));
export const CUSTOM_AZKAR_QUOTE =
  "«فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ»";