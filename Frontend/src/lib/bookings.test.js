import { describe, expect, it } from "vitest";
import { groupBookings } from "./bookings";

const NOW = new Date("2026-12-14T10:00:00Z");
const booking = (id, status, eventStartTime) => ({ id, status, eventStartTime });

describe("groupBookings", () => {
  it("splits bookings into upcoming, past and cancelled", () => {
    const groups = groupBookings(
      [
        booking(1, "CONFIRMED", "2026-12-20T10:00:00Z"),
        booking(2, "CONFIRMED", "2026-12-01T10:00:00Z"),
        booking(3, "CANCELLED", "2026-12-20T10:00:00Z"),
        booking(4, "CANCELLED", "2026-12-01T10:00:00Z"),
      ],
      NOW
    );
    expect(groups.upcoming.map((b) => b.id)).toEqual([1]);
    expect(groups.past.map((b) => b.id)).toEqual([2]);
    expect(groups.cancelled.map((b) => b.id)).toEqual([3, 4]);
  });

  it("lists upcoming bookings soonest first", () => {
    const groups = groupBookings(
      [
        booking(1, "CONFIRMED", "2026-12-25T10:00:00Z"),
        booking(2, "CONFIRMED", "2026-12-18T10:00:00Z"),
      ],
      NOW
    );
    expect(groups.upcoming.map((b) => b.id)).toEqual([2, 1]);
  });

  it("returns empty groups for no bookings", () => {
    expect(groupBookings([], NOW)).toEqual({ upcoming: [], past: [], cancelled: [] });
  });
});