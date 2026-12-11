import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  generateMeetingUrl,
  resolveLessonMeetingUrl,
} from "../../domain/rules/meeting-url.rule.js";

describe("Unit: Live Meeting URL Rule (Jitsi Meet)", () => {
  it("generates a real instant Jitsi Meet room URL", () => {
    const url = generateMeetingUrl();
    assert.match(url, /^https:\/\/meet\.jit\.si\/tarteel-[a-f0-9]{10}$/);
  });

  it("prefers explicit HTTPS meetingUrl over circle URL or auto-generation", () => {
    const url = resolveLessonMeetingUrl(
      "https://meet.jit.si/tarteel-custom-room",
      "https://meet.jit.si/tarteel-fallback",
    );
    assert.equal(url, "https://meet.jit.si/tarteel-custom-room");
  });

  it("falls back to circle HTTPS URL when request URL is absent or unsafe", () => {
    const url = resolveLessonMeetingUrl(
      "javascript:alert(1)",
      "https://meet.jit.si/tarteel-fallback",
    );
    assert.equal(url, "https://meet.jit.si/tarteel-fallback");
  });

  it("auto-generates a Jitsi Meet URL when neither URL is provided", () => {
    const url = resolveLessonMeetingUrl(undefined, undefined);
    assert.match(url, /^https:\/\/meet\.jit\.si\/tarteel-[a-f0-9]{10}$/);
  });
});
