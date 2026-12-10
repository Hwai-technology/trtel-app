import type {
  AdminQuestion,
  AnswerSubmissionResult,
  PublicQuestion,
  QuestionType,
  ReminderItem,
} from "@/interfaces/shared/knowledge.interface";
import { assertSecureGatewayUrl } from "@/services/cloud/security";
import { fetchWithTimeout } from "@/services/networkErrors";

function apiBase(): string {
  return assertSecureGatewayUrl(process.env.EXPO_PUBLIC_MONGO_GATEWAY_URL);
}

function authHeaders(token: string): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
}

/* ---- User / Public API ---- */

export async function fetchPublishedQuestionsApi(): Promise<PublicQuestion[]> {
  const res = await fetchWithTimeout(`${apiBase()}/questions`, {
    headers: { Accept: "application/json" },
  });
  const json = (await res.json()) as { questions?: PublicQuestion[] };
  return Array.isArray(json.questions) ? json.questions : [];
}

export async function submitQuestionAnswerApi(
  questionId: string,
  answer: string,
): Promise<AnswerSubmissionResult> {
  const res = await fetchWithTimeout(
    `${apiBase()}/questions/${encodeURIComponent(questionId)}/answer`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ answer }),
    },
  );
  return (await res.json()) as AnswerSubmissionResult;
}

export async function fetchPublishedRemindersApi(): Promise<ReminderItem[]> {
  const res = await fetchWithTimeout(`${apiBase()}/reminders`, {
    headers: { Accept: "application/json" },
  });
  const json = (await res.json()) as { reminders?: ReminderItem[] };
  return Array.isArray(json.reminders) ? json.reminders : [];
}

/* ---- Admin-Only API ---- */

export async function fetchAdminQuestionsApi(
  token: string,
): Promise<AdminQuestion[]> {
  const res = await fetchWithTimeout(`${apiBase()}/admin/questions`, {
    headers: authHeaders(token),
  });
  const json = (await res.json()) as { questions?: AdminQuestion[] };
  return Array.isArray(json.questions) ? json.questions : [];
}

export async function createAdminQuestionApi(
  token: string,
  payload: {
    text: string;
    type: QuestionType;
    options?: string[];
    correctAnswer: string;
    explanation?: string;
    category?: string;
    isPublished: boolean;
  },
): Promise<AdminQuestion> {
  const res = await fetchWithTimeout(`${apiBase()}/admin/questions`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const json = (await res.json()) as { question: AdminQuestion };
  return json.question;
}

export async function toggleQuestionPublishApi(
  token: string,
  id: string,
  isPublished: boolean,
): Promise<AdminQuestion> {
  const res = await fetchWithTimeout(
    `${apiBase()}/admin/questions/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: authHeaders(token),
      body: JSON.stringify({ isPublished }),
    },
  );
  const json = (await res.json()) as { question: AdminQuestion };
  return json.question;
}

export async function deleteAdminQuestionApi(
  token: string,
  id: string,
): Promise<void> {
  await fetchWithTimeout(
    `${apiBase()}/admin/questions/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: authHeaders(token),
    },
  );
}

export async function fetchAdminRemindersApi(
  token: string,
): Promise<ReminderItem[]> {
  const res = await fetchWithTimeout(`${apiBase()}/admin/reminders`, {
    headers: authHeaders(token),
  });
  const json = (await res.json()) as { reminders?: ReminderItem[] };
  return Array.isArray(json.reminders) ? json.reminders : [];
}

export async function createAdminReminderApi(
  token: string,
  payload: {
    title: string;
    message: string;
    category?: string;
    isPublished: boolean;
  },
): Promise<ReminderItem> {
  const res = await fetchWithTimeout(`${apiBase()}/admin/reminders`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const json = (await res.json()) as { reminder: ReminderItem };
  return json.reminder;
}

export async function toggleReminderPublishApi(
  token: string,
  id: string,
  isPublished: boolean,
): Promise<ReminderItem> {
  const res = await fetchWithTimeout(
    `${apiBase()}/admin/reminders/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: authHeaders(token),
      body: JSON.stringify({ isPublished }),
    },
  );
  const json = (await res.json()) as { reminder: ReminderItem };
  return json.reminder;
}

export async function deleteAdminReminderApi(
  token: string,
  id: string,
): Promise<void> {
  await fetchWithTimeout(
    `${apiBase()}/admin/reminders/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: authHeaders(token),
    },
  );
}
