import type { UserRole } from "@/interfaces/auth/auth.interface";
import { assertSecureGatewayUrl } from "@/services/cloud/security";
import { fetchWithTimeout } from "@/services/networkErrors";

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: number;
}

function apiBase(): string {
  return assertSecureGatewayUrl(process.env.EXPO_PUBLIC_MONGO_GATEWAY_URL);
}

export async function fetchAdminUsersApi(
  token: string,
  role?: UserRole,
): Promise<AdminUserRecord[]> {
  const qs = role ? `?role=${encodeURIComponent(role)}` : "";
  const res = await fetchWithTimeout(`${apiBase()}/admin/users${qs}`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  const json = (await res.json()) as { users?: AdminUserRecord[] };
  return Array.isArray(json.users) ? json.users : [];
}

export async function toggleAdminUserActiveApi(
  token: string,
  userId: string,
  isActive: boolean,
): Promise<AdminUserRecord> {
  const res = await fetchWithTimeout(
    `${apiBase()}/admin/users/${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ isActive }),
    },
  );
  const json = (await res.json()) as { user: AdminUserRecord };
  return json.user;
}
