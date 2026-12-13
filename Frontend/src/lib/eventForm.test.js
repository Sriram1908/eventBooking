import { describe, expect, it } from "vitest";
import { eventToForm, formToPayload } from "./eventForm";

const event = {
  id: 1,
  code: "ROCK-1",
  name: "Rock night",
  venue: "Grand Arena",
  category: "concert",
  startTime: "2026-12-20T18:30:00Z",
  ticketPrice: 499.5,
  seatsAvailable: 80,
};

describe("eventToForm", () => {
  it("turns an event into string values and a local datetime", () => {
    const form = eventToForm(event);
    expect(form.ticketPrice).toBe("499.5");
    expect(form.seatsAvailable).toBe("80");
    expect(form.startTime).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  });
});

describe("formToPayload", () => {
  it("trims text and converts numbers", () => {
    const payload = formToPayload({
      ...eventToForm(event),
      code: "  ROCK-1 ",
      ticketPrice: "500",
      seatsAvailable: "100",
    });
    expect(payload.code).toBe("ROCK-1");
    expect(payload.ticketPrice).toBe(500);
    expect(payload.seatsAvailable).toBe(100);
  });

  it("keeps the same instant through a round trip", () => {
    const payload = formToPayload(eventToForm(event));
    expect(new Date(payload.startTime).getTime()).toBe(new Date(event.startTime).getTime());
  });
});