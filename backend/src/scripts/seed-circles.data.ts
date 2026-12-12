import { ENV } from "../core/config/env.js";
import type { UserRole } from "../features/auth/user.entity.js";
import type { CircleEntity } from "../features/circles/circle.entity.js";

export interface SeedUserInput {
  key: "admin" | "teacher" | "student1" | "student2" | "student3";
  /** Deterministic 24-hex ObjectId so reseeds never break existing user sessions or circle ownership. */
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export const SEED_USERS: readonly SeedUserInput[] = [
  {
    key: "admin",
    id: "670000000000000000000001",
    name: "مدير النظام",
    email: "admin@tarteel.app",
    password: ENV.seedPasswords.admin,
    role: "admin",
  },
  {
    key: "teacher",
    id: "670000000000000000000002",
    name: "الشيخ أحمد المقرئ",
    email: "teacher@tarteel.app",
    password: ENV.seedPasswords.teacher,
    role: "teacher",
  },
  {
    key: "student1",
    id: "670000000000000000000003",
    name: "عبدالله السالم",
    email: "student@tarteel.app",
    password: ENV.seedPasswords.student,
    role: "student",
  },
  {
    key: "student2",
    id: "670000000000000000000004",
    name: "عمر المنصور",
    email: "student2@tarteel.app",
    password: ENV.seedPasswords.student,
    role: "student",
  },
  {
    key: "student3",
    id: "670000000000000000000005",
    name: "فاطمة الزهراء",
    email: "student3@tarteel.app",
    password: ENV.seedPasswords.student,
    role: "student",
  },
];

export function buildSeedCircles(
  teacherId: string,
  teacherName: string,
  teacherEmail: string,
  now: number,
): CircleEntity[] {
  const normalizedTeacherEmail = teacherEmail.toLowerCase();
  return [
    {
      id: "cir-hifz-01",
      title: "حلقة حفظ سورة البقرة وتثبيتها",
      category: "تحفيظ القرآن",
      description:
        "حلقة يومية منظمة لحفظ ومراجعة سورة البقرة مع متابعة فردية بنظام الأدوار المباشر وتصحيح التلاوة.",
      meetingDays: [0, 2, 4],
      frequency: "3 أيام أسبوعياً",
      startHour: 19,
      startMinute: 0,
      durationMinutes: 60,
      sessionMode: "مباشر عبر Jitsi Meet",
      maxStudents: 25,
      enrolledStudents: 3,
      isActive: true,
      tags: ["حفظ", "سورة البقرة", "مراجعة"],
      meetingPlatform: "Jitsi Meet",
      meetingUrl: "https://meet.jit.si/tarteel-cir-hifz-01",
      teacherRole: "المعلم",
      teacherName,
      teacherEmail: normalizedTeacherEmail,
      teacherBio: "مجاز بالقراءات العشر وخبرة في تعليم القرآن الكريم.",
      teacherExperience: "10 سنوات خبرة في الإقراء والتحفيظ",
      createdBy: teacherId,
      createdAt: now - 86_400_000 * 3,
    },
    {
      id: "cir-tajweed-02",
      title: "حلقة تصحيح التلاوة وأحكام التجويد",
      category: "التجويد والتلاوة",
      description:
        "تطبيق عملي لأحكام النون الساكنة والمدود ومخارج الحروف مع قراءة جماعية وفردية.",
      meetingDays: [1, 3],
      frequency: "يومان أسبوعياً",
      startHour: 20,
      startMinute: 30,
      durationMinutes: 45,
      sessionMode: "مباشر عبر Jitsi Meet",
      maxStudents: 20,
      enrolledStudents: 0,
      isActive: true,
      tags: ["تجويد", "تصحيح تلاوة", "مخارج الحروف"],
      meetingPlatform: "Jitsi Meet",
      meetingUrl: "https://meet.jit.si/tarteel-cir-tajweed-02",
      teacherRole: "المعلم",
      teacherName,
      teacherEmail: normalizedTeacherEmail,
      teacherBio: "مجاز برواية حفص عن عاصم ومتخصص في مخارج الحروف.",
      teacherExperience: "10 سنوات خبرة في الإقراء والتحفيظ",
      createdBy: teacherId,
      createdAt: now - 86_400_000 * 2,
    },
    {
      id: "cir-hadith-03",
      title: "حلقة شرح الأربعين النووية ورياض الصالحين",
      category: "الحديث والسنة",
      description:
        "قراءة وشرح أحاديث الأربعين النووية مع ربطها بالتطبيق العملي اليومي.",
      meetingDays: [5],
      frequency: "أسبوعياً يوم الجمعة",
      startHour: 17,
      startMinute: 0,
      durationMinutes: 60,
      sessionMode: "مباشر عبر Jitsi Meet",
      maxStudents: 40,
      enrolledStudents: 0,
      isActive: true,
      tags: ["حديث", "الأربعون النووية", "رياض الصالحين"],
      meetingPlatform: "Jitsi Meet",
      teacherRole: "المعلم",
      teacherName,
      teacherEmail: normalizedTeacherEmail,
      teacherBio: "باحث في السنة النبوية وشروح الحديث الشريف.",
      teacherExperience: "10 سنوات خبرة في التعليم الشرعي",
      createdBy: teacherId,
      createdAt: now - 86_400_000,
    },
    {
      id: "cir-tafsir-04",
      title: "حلقة تدبّر جزء عمّ (مؤجلة مؤقتاً)",
      category: "التفسير والتدبر",
      description:
        "وقفة أسبوعية مع معاني قصار السور ومقاصدها التربوية والإيمانية.",
      meetingDays: [6],
      frequency: "أسبوعياً يوم السبت",
      startHour: 18,
      startMinute: 0,
      durationMinutes: 45,
      sessionMode: "مباشر عبر Jitsi Meet",
      maxStudents: 30,
      enrolledStudents: 0,
      isActive: false,
      tags: ["تفسير", "جزء عم", "تدبر"],
      meetingPlatform: "Jitsi Meet",
      teacherRole: "المعلم",
      teacherName,
      teacherEmail: normalizedTeacherEmail,
      teacherBio: "مهتم بتبسيط معاني القرآن الكريم وتدبره.",
      teacherExperience: "10 سنوات خبرة في التعليم الشرعي",
      createdBy: teacherId,
      createdAt: now,
    },
  ];
}
