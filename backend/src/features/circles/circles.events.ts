import type { CircleEntity, CircleRequestEntity } from "./circle.entity.js";

export const CIRCLES_WS_PATH = "/ws/circles";

export enum CircleEventType {
  CONNECTED = "circle:connected",
  JOIN_REQUEST_CREATED = "circle:join_request_created",
  JOIN_REQUEST_CANCELLED = "circle:join_request_cancelled",
  JOIN_REQUEST_APPROVED = "circle:join_request_approved",
  JOIN_REQUEST_REJECTED = "circle:join_request_rejected",
  STUDENT_REMOVED = "circle:student_removed",
  CIRCLE_CREATED = "circle:created",
  CIRCLE_UPDATED = "circle:updated",
}

export interface CircleRequestEventPayload {
  circleId: string;
  circleTitle?: string;
  userId: string;
  request?: CircleRequestEntity;
  reason?: string;
  enrolledStudents?: number;
}

export interface CircleCatalogEventPayload {
  circle: CircleEntity;
}

export interface CircleConnectedPayload {
  userId: string;
  role: string;
}

export type CircleEventPayload =
  | CircleConnectedPayload
  | CircleRequestEventPayload
  | CircleCatalogEventPayload;

export interface CircleEventEnvelope<TPayload = CircleEventPayload> {
  event: CircleEventType;
  timestamp: number;
  payload: TPayload;
}

export function createCircleEvent<TPayload>(
  event: CircleEventType,
  payload: TPayload,
): CircleEventEnvelope<TPayload> {
  return {
    event,
    timestamp: Date.now(),
    payload,
  };
}
