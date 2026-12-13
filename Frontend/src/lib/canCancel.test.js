import { describe, expect, it } from "vitest";
import { canCancel } from "./canCancel";

const NOW = new Date("2026-12-14T10:00:00Z");
const booking = (overrides) => ({
  status: "CONFIRMED",
  eventStartTime: "2026-12-20T18:30:00Z",
  ...overrides,
});

describe("canCancel", () => {
  it("allows cancelling a confirmed booking for a future event", () => {
    expect(canCancel(booking(), NOW)).toBe(true);
  });

  it("rejects an already cancelled booking", () => {
    expect(canCancel(booking({ status: "CANCELLED" }), NOW)).toBe(false);
  });

  it("rejects a booking whose event has started", () => {
    expect(canCancel(booking({ eventStartTime: "2026-12-14T09:00:00Z" }), NOW)).toBe(false);
  });

  it("rejects a booking whose event starts exactly now", () => {
    expect(canCancel(booking({ eventStartTime: NOW.toISOString() }), NOW)).toBe(false);
  });
});