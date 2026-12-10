import type {
  Circle,
  CircleRequest,
  RequestStatus,
} from "@/interfaces/circles/circle.interface";
import { assertSecureGatewayUrl } from "@/services/cloud/security";
import { fetchWithTimeout } from "@/services/networkErrors";

function apiBase(): string {
  return assertSecureGatewayUrl(process.env.EXPO_PUBLIC_MONGO_GATEWAY_URL);
}

function authHeaders(token?: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function fetchCirclesApi(): Promise<Circle[]> {
  const res = await fetchWithTimeout(`${apiBase()}/circles`, {
    headers: { Accept: "application/json" },
  });
  const json = (await res.json()) as { circles?: Circle[] };
  return Array.isArray(json.circles) ? json.circles : [];
}

export async function createCircleApi(
  token: string,
  payload: Partial<Circle> & { title: string },
): Promise<Circle> {
  const res = await fetchWithTimeout(`${apiBase()}/circles`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const json = (await res.json()) as { circle: Circle };
  return json.circle;
}

export async function updateCircleApi(
  token: string,
  circleId: string,
  updates: { isActive?: boolean; title?: string },
): Promise<Circle> {
  const res = await fetchWithTimeout(
    `${apiBase()}/circles/${encodeURIComponent(circleId)}`,
    {
      method: "PATCH",
      headers: authHeaders(token),
      body: JSON.stringify(updates),
    },
  );
  const json = (await res.json()) as { circle: Circle };
  return json.circle;
}

export async function fetchCircleRequestsApi(
  token: string,
): Promise<CircleRequest[]> {
  const res = await fetchWithTimeout(`${apiBase()}/circle-requests`, {
    headers: authHeaders(token),
  });
  const json = (await res.json()) as { requests?: CircleRequest[] };
  return Array.isArray(json.requests) ? json.requests : [];
}

export async function submitCircleRequestApi(
  token: string,
  circleId: string,
): Promise<CircleRequest> {
  const res = await fetchWithTimeout(`${apiBase()}/circle-requests`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ circleId }),
  });
  const json = (await res.json()) as { request: CircleRequest };
  return json.request;
}

export async function cancelCircleRequestApi(
  token: string,
  circleId: string,
): Promise<void> {
  await fetchWithTimeout(
    `${apiBase()}/circle-requests/${encodeURIComponent(circleId)}`,
    {
      method: "DELETE",
      headers: authHeaders(token),
    },
  );
}

export async function updateCircleRequestStatusApi(
  token: string,
  circleId: string,
  status: RequestStatus,
  rejectionReason?: string,
): Promise<CircleRequest> {
  const res = await fetchWithTimeout(
    `${apiBase()}/circle-requests/${encodeURIComponent(circleId)}`,
    {
      method: "PATCH",
      headers: authHeaders(token),
      body: JSON.stringify({ status, rejectionReason }),
    },
  );
  const json = (await res.json()) as { request: CircleRequest };
  return json.request;
}
