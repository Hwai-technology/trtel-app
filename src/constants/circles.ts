export type CircleStatus = "accepted" | "available" | "pending"  | "rejected";
export type StatusFilter = "all" | CircleStatus;

export type RequestStatus = "pending" | "accepted" | "rejected";

export type CircleRequest = {
  circleId: string;
  status: RequestStatus;
  requestedAt: number;
  rejectionReason?: string;
};

export type Circle = {
  id: string;
  title: string;
  category: string;
  description: string;
  meetingDays: number[]; // 0 = الأحد ... 6 = السبت
  frequency: string;
  startHour: number; // بنظام 24 ساعة
  startMinute: number;
  durationMinutes: number;
  sessionMode: string;
  maxStudents: number;
  enrolledStudents?: number;
  isActive?: boolean;
  tags: string[];
  meetingPlatform: string;
  meetingUrl?: string; // فاضي = ما انضاف رابط لسا
  teacherRole: string;
  teacherName: string;
  teacherBio: string;
  teacherExperience: string;
  teacherPhoto?: string;
};

export const STATUS_LABELS: Record<CircleStatus, string> = {
  accepted: "مقبولة",
  available: "متاحة للانضمام",
  pending: "بانتظار القبول", rejected: "مرفوضة",
};

export const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: "الكل", value: "all" },
  { label: STATUS_LABELS.accepted, value: "accepted" },
  { label: STATUS_LABELS.available, value: "available" },
  { label: STATUS_LABELS.pending, value: "pending" },
];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "قيد المراجعة",
  accepted: "مقبول",
  rejected: "مرفوض",
};

export const CIRCLES_TIMEZONE = "مكة المكرمة";

export const CIRCLE_CERTIFICATE = {
  title: "شهادة إتمام ومراجعة",
  description: "تُمنح للطلاب الملتزمين بعد اجتياز الاختبار النهائي",
};

/* ---------- دوال بتحسب النصوص من الأرقام ---------- */

const DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

// [6, 2] ← "السبت والثلاثاء"
export const daysLabel = (c: Circle) =>
  c.meetingDays.map((d) => DAY_NAMES[d]).join(" و");

function clock(hour: number, minute: number) {
  return {
    text: `${hour % 12 || 12}:${String(minute).padStart(2, "0")}`,
    period: hour < 12 ? "صباحاً" : "مساءً",
  };
}

function endClock(c: Circle) {
  const total = c.startHour * 60 + c.startMinute + c.durationMinutes;
  return clock(Math.floor(total / 60) % 24, total % 60);
}

// "5:00 مساءً"
export const startTimeLabel = (c: Circle) => {
  const t = clock(c.startHour, c.startMinute);
  return `${t.text} ${t.period}`;
};

// "من 5:00 مساءً إلى 6:30 مساءً"
export const timeFromToLabel = (c: Circle) => {
  const e = endClock(c);
  return `من ${startTimeLabel(c)} إلى ${e.text} ${e.period}`;
};

// "5:00 - 6:30 م"
export const timeRangeShort = (c: Circle) => {
  const s = clock(c.startHour, c.startMinute);
  const e = endClock(c);
  const short = (p: string) => (p === "صباحاً" ? "ص" : "م");

  return s.period === e.period
    ? `${s.text} - ${e.text} ${short(e.period)}`
    : `${s.text} ${short(s.period)} - ${e.text} ${short(e.period)}`;
};

// "السبت والثلاثاء · 5:00 مساءً"
export const scheduleLabel = (c: Circle) => `${daysLabel(c)} · ${startTimeLabel(c)}`;

// "السبت والثلاثاء · 5:00 - 6:30 م"
export const scheduleRangeLabel = (c: Circle) => `${daysLabel(c)} · ${timeRangeShort(c)}`;

export const durationLabel = (minutes: number) =>
  minutes === 60 ? "ساعة واحدة" : minutes === 90 ? "ساعة ونصف" : minutes === 120 ? "ساعتان" : `${minutes} دقيقة`;

// اللقاء القادم: أقرب موعد لسا ما صار
export function nextMeeting(c: Circle, now = new Date()) {
  for (let offset = 0; offset < 8; offset++) {
    const date = new Date(now);
    date.setDate(now.getDate() + offset);
    if (!c.meetingDays.includes(date.getDay())) continue;

    date.setHours(c.startHour, c.startMinute, 0, 0);
    if (date.getTime() <= now.getTime()) continue;

    const day = date.getDay();
    const dayLabel =
      offset === 0
        ? "اليوم"
        : offset === 1
          ? "غداً"
          : `${DAY_NAMES[day]} ${day === 5 ? "القادمة" : "القادم"}`;

    return { dayLabel, timeLabel: startTimeLabel(c) };
  }
  return null;
}

/* ---------- بيانات تجريبية ---------- */

// ⚠️ كلها تجريبية. الحلقات والمعلمين والروابط لازم ييجوا من السيرفر.
const SAMPLE_BIO = "نبذة تجريبية عن المعلم: الإجازات والشهادات تظهر هنا.";
const SAMPLE_EXPERIENCE = "سنوات الخبرة تظهر هنا (تجريبي)";
const SAMPLE_LINK = "https://example.com/meeting-demo"; // رابط وهمي

const SHARED = {
  frequency: "أسبوعياً",
  sessionMode: "تفاعلي مباشر",
  maxStudents: 12,
  meetingPlatform: "Zoom",
  teacherBio: SAMPLE_BIO,
  teacherExperience: SAMPLE_EXPERIENCE,
};

export const CIRCLES: Circle[] = [
  {
    ...SHARED,
    id: "204918",
    title: "حلقة حفظ القرآن الكريم",
    category: "حفظ ومراجعة",
    description:
      "تهدف الحلقة إلى تثبيت وضبط الأجزاء الخمسة الأخيرة من القرآن الكريم برواية حفص عن عاصم، مع متابعة يومية لمنهج الحفظ والمراجعة، واختبارات مرحلية دورية لتمكين الآيات وإتقان مخارج الحروف وأحكام التجويد الأساسية.",
    meetingDays: [6, 2],
    startHour: 17,
    startMinute: 0,
    durationMinutes: 90,
    enrolledStudents: 10,
    isActive: true,
    tags: ["رواية حفص عن عاصم", "مستويات متقدمة ومتوسطة"],
    meetingUrl: SAMPLE_LINK,
    teacherRole: "المعلم",
    teacherName: "أحمد محمد",
  },
  {
    ...SHARED,
    id: "512803",
    title: "حلقة التلاوة والتجويد",
    category: "تجويد وتلاوة",
    description:
      "حلقة مخصصة لتلاوة القرآن الكريم ومراجعته وإتقان مخارج الحروف وأحكام التجويد ضمن لقاءات تفاعلية دورية برواية حفص عن عاصم.",
    meetingDays: [0, 3],
    startHour: 18,
    startMinute: 0,
    durationMinutes: 60,
    enrolledStudents: 8,
    isActive: true,
    tags: ["رواية حفص عن عاصم", "مستويات متقدمة ومتوسطة"],
    meetingUrl: SAMPLE_LINK,
    teacherRole: "المعلمة",
    teacherName: "سارة أحمد",
  },
  {
    ...SHARED,
    id: "893412",
    title: "حلقة ضبط المتشابهات ورسم المصحف",
    category: "إتقان وضبط",
    description:
      "تركّز الحلقة على ضبط الآيات المتشابهات وتمييزها، مع التعريف برسم المصحف العثماني وقواعده، وتدريبات منتظمة على الضبط.",
    meetingDays: [1, 4],
    startHour: 19,
    startMinute: 30,
    durationMinutes: 90,
    enrolledStudents: 9,
    isActive: false,
    tags: ["ضبط المتشابهات", "مستويات متقدمة"],
    teacherRole: "المعلّم",
    teacherName: "د. عبد الرحمن الشنقيطي",
  },
  {
    ...SHARED,
    id: "410972",
    title: "حلقة تصحيح التلاوة للمبتدئين",
    category: "تأسيس ومبتدئين",
    description:
      "حلقة تأسيسية للمبتدئين تبدأ بتصحيح القراءة وتعلّم الحروف ومخارجها، ثم الانتقال تدريجياً إلى قراءة سور قصيرة بإتقان.",
    meetingDays: [6, 5],
    startHour: 16,
    startMinute: 0,
    durationMinutes: 60,
    enrolledStudents: 6,
    isActive: true,
    tags: ["للمبتدئين", "رواية حفص عن عاصم"],
    meetingUrl: SAMPLE_LINK,
    teacherRole: "المعلمة",
    teacherName: "فاطمة الزهراء علي",
  },
  {
    ...SHARED,
    id: "773190",
    title: "حلقة الإقراء والإسناد برواية حفص",
    category: "إجازة وقراءات",
    description:
      "حلقة متقدمة للإقراء والإسناد برواية حفص عن عاصم، تتضمن العرض على الشيخ بانتظام وتهيئة الطالب للحصول على الإجازة.",
    meetingDays: [0, 2],
    startHour: 20,
    startMinute: 0,
    durationMinutes: 90,
    enrolledStudents: 12,
    isActive: true,
    tags: ["إجازة", "مستويات متقدمة"],
    teacherRole: "الشيخ",
    teacherName: "مصطفى إبراهيم الكردي",
  },
];

// طلبات الانضمام التجريبية (بتتطابق مع إحصائيات التصميم: ٥ طلبات)
const SAMPLE_DATE = new Date(2026, 10, 12).getTime(); // 12 نوفمبر 2026

export const SAMPLE_REQUESTS: CircleRequest[] = [
  { circleId: "204918", status: "pending", requestedAt: SAMPLE_DATE },
  { circleId: "512803", status: "accepted", requestedAt: SAMPLE_DATE },
  { circleId: "893412", status: "pending", requestedAt: SAMPLE_DATE },
  { circleId: "410972", status: "accepted", requestedAt: SAMPLE_DATE },
  {
    circleId: "773190",
    status: "rejected",
    requestedAt: SAMPLE_DATE,
    rejectionReason: "اكتمال الطاقة الاستيعابية للحلقة الحالية. يرجى متابعة المواعيد القادمة.",
  },
];

export const getCircle = (id?: string) => CIRCLES.find((c) => c.id === id);