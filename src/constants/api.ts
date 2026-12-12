import { assertSecureGatewayUrl } from "@/services/cloud/security";

/**
 * Single source of truth for Tarteel Backend API & WebSocket base URLs.
 * Every REST API service and WebSocket client in `src/` MUST resolve its base URL from here.
 *
 * Production routing (Cloudflare Tunnel -> Caddy `sites/tarteel.caddy` -> `tarteel-backend:18410`):
 * - REST API:  https://trtel.orivex.eu/api/...
 * - WebSocket: wss://trtel.orivex.eu/api/ws/lessons
 */
export const PRODUCTION_API_BASE_URL = "https://trtel.orivex.eu/api" as const;

export const API_CONFIG = {
  baseUrl: PRODUCTION_API_BASE_URL,
  defaultTimeoutMs: 12_000,
} as const;

/**
 * Resolves and validates the active Tarteel Backend API base URL.
 * Allows explicit override via `EXPO_PUBLIC_MONGO_GATEWAY_URL` (e.g. `.env` / `.env.local`),
 * defaulting to `PRODUCTION_API_BASE_URL` (`https://trtel.orivex.eu/api`).
 */
export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_MONGO_GATEWAY_URL?.trim();
  return assertSecureGatewayUrl(configured || PRODUCTION_API_BASE_URL);
}

/**
 * Derives the matching WebSocket base URL (`wss://...` or `ws://...`) from `getApiBaseUrl()`.
 */
export function getWsBaseUrl(): string {
  const base = getApiBaseUrl().replace(/\/+$/, "");
  if (base.startsWith("https://")) {
    return `wss://${base.slice("https://".length)}`;
  }
  if (base.startsWith("http://")) {
    return `ws://${base.slice("http://".length)}`;
  }
  return base;
}
