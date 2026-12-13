import { describe, expect, it } from "vitest";
import {
  endOfDayIso,
  formatCountdown,
  fromDatetimeLocal,
  startOfDayIso,
  toDatetimeLocal,
} from "./dates";

const NOW = new Date("2026-12-14T10:00:00Z");
const after = (ms) => new Date(NOW.getTime() + ms).toISOString();
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe("formatCountdown", () => {
  it("shows days and hours when more than a day away", () => {
    expect(formatCountdown("2026-12-20T18:30:00Z", NOW)).toBe("6d 8h");
  });

  it("shows hours and minutes within a day", () => {
    expect(formatCountdown(after(3 * HOUR + 20 * MIN), NOW)).toBe("3h 20m");
  });

  it("shows minutes within an hour", () => {
    expect(formatCountdown(after(12 * MIN), NOW)).toBe("12m");
  });

  it("shows a friendly label under a minute", () => {
    expect(formatCountdown(after(30_000), NOW)).toBe("under 1m");
  });

  it("says Started once the time has passed", () => {
    expect(formatCountdown(after(-DAY), NOW)).toBe("Started");
    expect(formatCountdown(NOW.toISOString(), NOW)).toBe("Started");
  });
});

describe("datetime-local conversion", () => {
  it("round-trips an ISO instant through the input format", () => {
    const iso = "2026-12-20T18:30:00.000Z";
    expect(fromDatetimeLocal(toDatetimeLocal(iso))).toBe(iso);
  });

  it("produces the yyyy-MM-ddTHH:mm shape the input expects", () => {
    expect(toDatetimeLocal("2026-12-20T18:30:00.000Z")).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  });
});

describe("day boundaries for filters", () => {
  it("covers a whole day from start to end", () => {
    const span = new Date(endOfDayIso("2026-12-20")) - new Date(startOfDayIso("2026-12-20"));
    expect(span).toBe(24 * HOUR - 1);
  });

  it("returns undefined for an empty date", () => {
    expect(startOfDayIso("")).toBeUndefined();
    expect(endOfDayIso(undefined)).toBeUndefined();
  });
});