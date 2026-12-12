export type CircleRequestStatus = "pending" | "accepted" | "rejected";

export interface CircleEntity {
  id: string;
  title: string;
  category: string;
  description: string;
  meetingDays: number[];
  frequency: string;
  startHour: number;
  startMinute: number;
  durationMinutes: number;
  sessionMode: string;
  maxStudents: number;
  enrolledStudents: number;
  isActive: boolean;
  tags: string[];
  meetingPlatform: string;
  meetingUrl?: string;
  teacherRole: string;
  teacherName: string;
  teacherEmail?: string;
  teacherBio: string;
  teacherExperience: string;
  createdBy: string;
  createdAt: number;
}

export interface CircleRequestEntity {
  circleId: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: CircleRequestStatus;
  rejectionReason?: string;
  requestedAt: number;
}
