import type { LessonServerEventEnvelope } from "../../contracts/index.js";

export function openLessonWs(
  url: string,
): Promise<{ ws: WebSocket; messages: LessonServerEventEnvelope[] }> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const messages: LessonServerEventEnvelope[] = [];
    const timer = setTimeout(() => reject(new Error("WS timeout")), 5000);
    ws.addEventListener("message", (ev) => {
      try {
        messages.push(JSON.parse(String(ev.data)) as LessonServerEventEnvelope);
      } catch {
        // Ignore malformed
      }
    });
    ws.addEventListener("open", () => {
      clearTimeout(timer);
      resolve({ ws, messages });
    });
    ws.addEventListener("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

export async function waitForWsEvent(
  messages: LessonServerEventEnvelope[],
  predicate: (m: LessonServerEventEnvelope) => boolean,
  timeoutMs = 4000,
): Promise<LessonServerEventEnvelope> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const found = messages.find(predicate);
    if (found) return found;
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error("Timed out waiting for WS event");
}

export function expectWsRejected(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const ws = new WebSocket(url);
    const timer = setTimeout(() => {
      try {
        ws.close();
      } catch {}
      resolve(true);
    }, 3000);
    ws.addEventListener("open", () => {
      clearTimeout(timer);
      ws.close();
      resolve(false);
    });
    ws.addEventListener("error", () => {
      clearTimeout(timer);
      resolve(true);
    });
    ws.addEventListener("close", () => {
      clearTimeout(timer);
      resolve(true);
    });
  });
}
