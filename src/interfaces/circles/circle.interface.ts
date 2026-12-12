import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export type CircleStatus =
  | "accepted"
  | "available"
  | "pending"
  | "rejected"
  | "owner"
  | "admin";
export type StatusFilter = "all" | CircleStatus;
export type RequestStatus = "pending" | "accepted" | "rejected";

export interface CircleRequest {
  circleId: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  status: RequestStatus;
  requestedAt: number;
  rejectionReason?: string;
}

export interface Circle {
  id: string;
  title: string;
  titleKey?: TranslationKey;
  category: string;
  categoryKey?: TranslationKey;
  description: string;
  descriptionKey?: TranslationKey;
  meetingDays: number[];
  frequency: string;
  frequencyKey?: TranslationKey;
  startHour: number;
  startMinute: number;
  durationMinutes: number;
  sessionMode: string;
  sessionModeKey?: TranslationKey;
  maxStudents: number;
  enrolledStudents?: number;
  isActive?: boolean;
  tags: string[];
  tagKeys?: TranslationKey[];
  meetingPlatform: string;
  meetingUrl?: string;
  teacherRole: string;
  teacherRoleKey?: TranslationKey;
  teacherName: string;
  teacherNameKey?: TranslationKey;
  teacherEmail?: string;
  teacherBio: string;
  teacherBioKey?: TranslationKey;
  teacherExperience: string;
  teacherExperienceKey?: TranslationKey;
  teacherPhoto?: string;
  createdBy?: string;
}

export interface StatusFilterOption {
  label: string;
  labelKey: TranslationKey;
  value: StatusFilter;
}
