import { useState } from "react";
import { categoryDot } from "../../lib/constants";
import { formatCountdown } from "../../lib/dates";
import { formatDateTime, formatMoney } from "../../lib/format";
import { canBook, ticketState } from "../../lib/ticketState";
import Button from "../ui/Button";
import QuantityStepper from "./QuantityStepper";
import SeatMeter from "./SeatMeter";
import Stamp from "./Stamp";

const NOTCH = "absolute h-5 w-5 rounded-full bg-paper";

export default function EventTicket({ event, now = new Date(), onBook }) {
  const [wanted, setWanted] = useState(1);
  const state = ticketState(event, now);
  const bookable = canBook(state);
  // Seats can shrink after a refresh, so never show more tickets than are left.
  const tickets = Math.max(1, Math.min(wanted, event.seatsAvailable));
  const closed = state === "soldOut" || state === "started";

  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border border-ink/40 bg-ticket transition hover:-translate-y-0.5 sm:flex-row">
      <div className={`relative flex-1 p-5 ${closed ? "[&>*:not(.stamp)]:opacity-60" : ""}`}>
        <Stamp state={state} seats={event.seatsAvailable} />
        <div className="flex items-center gap-2 font-mono text-xs">
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${categoryDot(event.category)}`} />
          <span className="capitalize">{event.category}</span>
          <span className="text-ink-soft">{event.code}</span>
        </div>
        <h2
          className={`mt-2 font-display text-2xl leading-tight font-medium ${
            state === "available" ? "" : "pr-24"
          }`}
        >
          {event.name}
        </h2>
        <p className="mt-1 text-sm text-ink-soft">{event.venue}</p>
        <p className="mt-1 font-mono text-xs">
          {formatDateTime(event.startTime, now)} ·{" "}
          {state === "started" ? "Started" : `starts in ${formatCountdown(event.startTime, now)}`}
        </p>
        <div className="mt-4">
          <SeatMeter seats={event.seatsAvailable} />
        </div>
      </div>

      <div className="relative flex flex-col justify-between gap-3 border-t-2 border-dashed border-ink/40 p-5 sm:w-52 sm:border-t-0 sm:border-l-2">
        <span aria-hidden="true" className={`${NOTCH} -top-2.5 -left-2.5 hidden sm:block`} />
        <span aria-hidden="true" className={`${NOTCH} -bottom-2.5 -left-2.5 hidden sm:block`} />
        <span aria-hidden="true" className={`${NOTCH} -top-2.5 -left-2.5 sm:hidden`} />
        <span aria-hidden="true" className={`${NOTCH} -top-2.5 -right-2.5 sm:hidden`} />

        <div>
          <p className="font-display text-3xl leading-none font-medium">
            {formatMoney(event.ticketPrice)}
          </p>
          <p className="mt-1 font-mono text-xs text-ink-soft">per ticket</p>
        </div>
        {bookable && (
          <QuantityStepper value={tickets} max={event.seatsAvailable} onChange={setWanted} />
        )}
        <Button disabled={!bookable} onClick={() => onBook(event, tickets)}>
          {bookable
            ? `Book ${tickets} ticket${tickets === 1 ? "" : "s"}`
            : state === "soldOut"
              ? "Sold out"
              : "Started"}
        </Button>
      </div>
    </article>
  );
}