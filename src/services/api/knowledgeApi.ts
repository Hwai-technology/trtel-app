import { getApiBaseUrl } from "@/constants/api";
import type {
  AdminQuestion,
  AnswerSubmissionResult,
  PublicQuestion,
  QuestionType,
  ReminderItem,
} from "@/interfaces/shared/knowledge.interface";
import { fetchWithTimeout } from "@/services/networkErrors";

function authHeaders(token: string): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
}

/* ---- User / Public API ---- */

export async function fetchPublishedQuestionsApi(): Promise<PublicQuestion[]> {
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/questions`, {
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
    `${getApiBaseUrl()}/questions/${encodeURIComponent(questionId)}/answer`,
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
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/reminders`, {
    headers: { Accept: "application/json" },
  });
  const json = (await res.json()) as { reminders?: ReminderItem[] };
  return Array.isArray(json.reminders) ? json.reminders : [];
}

/* ---- Admin-Only API ---- */

export async function fetchAdminQuestionsApi(
  token: string,
): Promise<AdminQuestion[]> {
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/admin/questions`, {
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
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/admin/questions`, {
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
    `${getApiBaseUrl()}/admin/questions/${encodeURIComponent(id)}`,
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
    `${getApiBaseUrl()}/admin/questions/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: authHeaders(token),
    },
  );
}

export async function fetchAdminRemindersApi(
  token: string,
): Promise<ReminderItem[]> {
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/admin/reminders`, {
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
  const res = await fetchWithTimeout(`${getApiBaseUrl()}/admin/reminders`, {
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
    `${getApiBaseUrl()}/admin/reminders/${encodeURIComponent(id)}`,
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
    `${getApiBaseUrl()}/admin/reminders/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: authHeaders(token),
    },
  );
}
