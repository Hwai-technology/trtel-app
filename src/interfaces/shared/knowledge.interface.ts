export type QuestionType = "true_false" | "multiple_choice" | "single_choice";

export interface PublicQuestion {
  id: string;
  text: string;
  type: QuestionType;
  options: string[];
  explanation?: string;
  category?: string;
  isPublished: boolean;
  correctCount: number;
  incorrectCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface AdminQuestion extends PublicQuestion {
  correctAnswer: string;
}

export interface AnswerSubmissionResult {
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  correctCount: number;
  incorrectCount: number;
}

export interface ReminderItem {
  id: string;
  title: string;
  message: string;
  category?: string;
  scheduledAt?: number | null;
  isPublished: boolean;
  createdAt: number;
  updatedAt: number;
}
