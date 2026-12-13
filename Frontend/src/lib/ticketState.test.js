import { describe, expect, it } from "vitest";
import { canBook, ticketState } from "./ticketState";

const NOW = new Date("2026-12-14T10:00:00Z");
const event = (overrides) => ({
  startTime: "2026-12-20T18:30:00Z",
  seatsAvailable: 50,
  ...overrides,
});

describe("ticketState", () => {
  it("is available when seats are plentiful", () => {
    expect(ticketState(event(), NOW)).toBe("available");
  });

  it("is low when 10 or fewer seats remain", () => {
    expect(ticketState(event({ seatsAvailable: 10 }), NOW)).toBe("low");
    expect(ticketState(event({ seatsAvailable: 11 }), NOW)).toBe("available");
  });

  it("is soldOut when no seats remain", () => {
    expect(ticketState(event({ seatsAvailable: 0 }), NOW)).toBe("soldOut");
  });

  it("is started once the start time has passed", () => {
    expect(ticketState(event({ startTime: "2026-12-14T09:00:00Z" }), NOW)).toBe("started");
  });

  it("treats an event starting exactly now as started", () => {
    expect(ticketState(event({ startTime: NOW.toISOString() }), NOW)).toBe("started");
  });

  it("reports started before soldOut for a past sold-out event", () => {
    expect(
      ticketState(event({ startTime: "2026-12-01T09:00:00Z", seatsAvailable: 0 }), NOW)
    ).toBe("started");
  });
});

describe("canBook", () => {
  it("allows booking only for available and low states", () => {
    expect(canBook("available")).toBe(true);
    expect(canBook("low")).toBe(true);
    expect(canBook("soldOut")).toBe(false);
    expect(canBook("started")).toBe(false);
  });
});