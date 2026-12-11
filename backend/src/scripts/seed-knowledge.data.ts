import type {
  QuestionEntity,
  ReminderEntity,
} from "../features/knowledge/knowledge.entity.js";

export function buildSeedQuestions(now: number): QuestionEntity[] {
  return [
    {
      id: "q-today-tf-01",
      text: "سورة الإخلاص تعدل ثلث القرآن الكريم في الأجر.",
      type: "true_false",
      options: ["صح", "خطأ"],
      correctAnswer: "صح",
      explanation:
        "ثبت في صحيح البخاري أن النبي ﷺ قال في سورة الإخلاص: «والذي نفسي بيده إنها لتعدل ثلث القرآن».",
      category: "علوم القرآن",
      isPublished: true,
      correctCount: 0,
      incorrectCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "q-today-mc-02",
      text: "كم عدد آيات سورة الفاتحة؟",
      type: "multiple_choice",
      options: ["5 آيات", "6 آيات", "7 آيات", "8 آيات"],
      correctAnswer: "7 آيات",
      explanation:
        "سورة الفاتحة هي السبع المثاني، وعدد آياتها سبع آيات باتفاق العلماء.",
      category: "القرآن الكريم",
      isPublished: true,
      correctCount: 0,
      incorrectCount: 0,
      createdAt: now - 1000,
      updatedAt: now - 1000,
    },
    {
      id: "q-today-sc-03",
      text: "ما هي أطول سورة في القرآن الكريم؟",
      type: "single_choice",
      options: ["سورة البقرة", "سورة آل عمران", "سورة النساء", "سورة الأعراف"],
      correctAnswer: "سورة البقرة",
      explanation: "سورة البقرة هي أطول سورة في القرآن الكريم وعدد آياتها 286 آية.",
      category: "القرآن الكريم",
      isPublished: true,
      correctCount: 0,
      incorrectCount: 0,
      createdAt: now - 2000,
      updatedAt: now - 2000,
    },
    {
      id: "q-draft-admin-04",
      text: "كم عدد السور المكية في القرآن الكريم تقريباً؟ (مسودة للإدارة)",
      type: "multiple_choice",
      options: ["86 سورة", "28 سورة", "114 سورة", "60 سورة"],
      correctAnswer: "86 سورة",
      explanation: "يبلغ عدد السور المكية 86 سورة والمدنية 28 سورة على المشهور.",
      category: "مسودة",
      isPublished: false,
      correctCount: 0,
      incorrectCount: 0,
      createdAt: now - 3000,
      updatedAt: now - 3000,
    },
  ];
}

export function buildSeedReminders(now: number): ReminderEntity[] {
  return [
    {
      id: "rem-today-01",
      title: "ورد اليوم وأذكار الصباح والمساء",
      message:
        "لا تنسَ وردك اليومي من القرآن الكريم والمحافظة على أذكار الصباح والمساء.",
      category: "أذكار وورد",
      scheduledAt: now - 60_000,
      isPublished: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "rem-today-02",
      title: "تنبيه حلقة حفظ سورة البقرة المباشرة",
      message:
        "تبدأ الحلقة المباشرة اليوم الساعة 7:00 مساءً عبر Google Meet — بادر بالدخول لحجز دورك في الطابور.",
      category: "الحلقات المباشرة",
      scheduledAt: now - 30_000,
      isPublished: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "rem-draft-03",
      title: "تذكير صيام الإثنين والخميس (مسودة للإدارة)",
      message: "تذكير بفضل صيام الإثنين والخميس، جاهز للنشر من لوحة الإدارة.",
      category: "نوافل",
      scheduledAt: now + 86_400_000,
      isPublished: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
}
