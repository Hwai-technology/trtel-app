export type QuestionType = "true_false" | "multiple_choice" | "single_choice";

export interface QuestionEntity {
  id: string;
  text: string;
  type: QuestionType;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  category?: string;
  isPublished: boolean;
  correctCount: number;
  incorrectCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface ReminderEntity {
  id: string;
  title: string;
  message: string;
  category?: string;
  scheduledAt: number | null;
  isPublished: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface AppVersionConfigEntity {
  key: "version";
  minVersion: string;
  latestVersion: string;
  forceUpdate: boolean;
  updateUrlAndroid: string;
  updateUrlIos: string;
  releaseNotesAr?: string;
  releaseNotesEn?: string;
  updatedAt: number;
}
