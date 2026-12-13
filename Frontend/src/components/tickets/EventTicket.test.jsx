import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import EventTicket from "./EventTicket";

const NOW = new Date("2026-12-14T10:00:00Z");
const makeEvent = (overrides) => ({
  id: 7,
  code: "ROCK-1",
  name: "Rock night",
  venue: "Grand Arena",
  category: "concert",
  startTime: "2026-12-20T18:30:00Z",
  ticketPrice: 500,
  seatsAvailable: 50,
  ...overrides,
});

function setup(overrides) {
  const event = makeEvent(overrides);
  const onBook = vi.fn();
  render(<EventTicket event={event} now={NOW} onBook={onBook} />);
  return { event, onBook, user: userEvent.setup() };
}

const bookButton = () => screen.getByRole("button", { name: /^book \d+ tickets?$/i });

describe("EventTicket", () => {
  it("shows the event details and the ticket price", () => {
    setup();
    expect(screen.getByRole("heading", { name: "Rock night" })).toBeInTheDocument();
    expect(screen.getByText("Grand Arena")).toBeInTheDocument();
    expect(screen.getByText("ROCK-1")).toBeInTheDocument();
    expect(screen.getByText(/500/)).toBeInTheDocument();
  });

  it("books one ticket by default", async () => {
    const { event, onBook, user } = setup();
    await user.click(bookButton());
    expect(onBook).toHaveBeenCalledWith(event, 1);
  });

  it("lets the user choose how many tickets to book", async () => {
    const { event, onBook, user } = setup();
    await user.click(screen.getByRole("button", { name: "More tickets" }));
    await user.click(screen.getByRole("button", { name: "More tickets" }));

    expect(bookButton()).toHaveAccessibleName("Book 3 tickets");
    await user.click(bookButton());
    expect(onBook).toHaveBeenCalledWith(event, 3);
  });

  it("stops at the number of seats available", async () => {
    const { user } = setup({ seatsAvailable: 2 });
    const more = screen.getByRole("button", { name: "More tickets" });
    await user.click(more);
    await user.click(more);
    await user.click(more);

    expect(bookButton()).toHaveAccessibleName("Book 2 tickets");
    expect(more).toBeDisabled();
  });

  it("does not go below one ticket", () => {
    setup();
    expect(screen.getByRole("button", { name: "Fewer tickets" })).toBeDisabled();
  });

  it("disables booking for a sold-out event", async () => {
    const { onBook, user } = setup({ seatsAvailable: 0 });
    const button = screen.getByRole("button", { name: "Sold out" });

    expect(button).toBeDisabled();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    await user.click(button);
    expect(onBook).not.toHaveBeenCalled();
  });

  it("disables booking for an event that has started", () => {
    setup({ startTime: "2026-12-14T09:00:00Z" });
    expect(screen.getByRole("button", { name: "Started" })).toBeDisabled();
  });

  it("stamps events that are almost full", () => {
    setup({ seatsAvailable: 3 });
    expect(screen.getByText("Only 3 left")).toBeInTheDocument();
  });
});