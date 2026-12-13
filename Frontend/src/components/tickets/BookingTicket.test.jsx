import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import BookingTicket from "./BookingTicket";

const NOW = new Date("2026-12-14T10:00:00Z");
const makeBooking = (overrides) => ({
  id: 42,
  eventId: 7,
  eventName: "Rock night",
  eventStartTime: "2026-12-20T18:30:00Z",
  tickets: 3,
  totalPrice: 1500,
  bookedAt: "2026-12-13T09:00:00Z",
  status: "CONFIRMED",
  ...overrides,
});

function setup(overrides) {
  const booking = makeBooking(overrides);
  const onCancel = vi.fn();
  render(<BookingTicket booking={booking} now={NOW} onCancel={onCancel} />);
  return { booking, onCancel, user: userEvent.setup() };
}

describe("BookingTicket", () => {
  it("shows the booking number, event, ticket count and total", () => {
    setup();
    expect(screen.getByText("Booking no. 00042")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Rock night" })).toBeInTheDocument();
    expect(screen.getByText(/3 tickets/)).toBeInTheDocument();
    expect(screen.getByText(/1,500/)).toBeInTheDocument();
  });

  it("allows cancelling an upcoming confirmed booking", async () => {
    const { booking, onCancel, user } = setup();
    await user.click(screen.getByRole("button", { name: /cancel booking/i }));
    expect(onCancel).toHaveBeenCalledWith(booking);
  });

  it("hides the cancel button and stamps a cancelled booking void", () => {
    setup({ status: "CANCELLED" });
    expect(screen.queryByRole("button", { name: /cancel booking/i })).not.toBeInTheDocument();
    expect(screen.getByText("Void")).toBeInTheDocument();
  });

  it("hides the cancel button once the event has started", () => {
    setup({ eventStartTime: "2026-12-14T09:00:00Z" });
    expect(screen.queryByRole("button", { name: /cancel booking/i })).not.toBeInTheDocument();
    expect(screen.getByText("Event started")).toBeInTheDocument();
  });
});