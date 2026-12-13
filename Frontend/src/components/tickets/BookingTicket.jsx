import { canCancel } from "../../lib/canCancel";
import { formatDateTime, formatMoney } from "../../lib/format";
import Button from "../ui/Button";
import Barcode from "./Barcode";

const NOTCH = "absolute h-5 w-5 rounded-full bg-paper";

export default function BookingTicket({ booking, now = new Date(), onCancel }) {
  const cancelled = booking.status === "CANCELLED";
  const started = new Date(booking.eventStartTime) <= now;
  const label = booking.tickets === 1 ? "ticket" : "tickets";

  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border border-ink/40 bg-ticket sm:flex-row">
      <div className="relative flex-1 p-5">
        {cancelled && (
          <span className="absolute top-1/2 right-6 -translate-y-1/2 -rotate-12 rounded border-2 border-vermilion px-3 py-1 font-mono text-xl font-medium text-vermilion">
            Void
          </span>
        )}
        <p className="font-mono text-xs text-ink-soft">
          Booking no. {String(booking.id).padStart(5, "0")}
        </p>
        <h2
          className={`mt-1 font-display text-2xl font-medium ${
            cancelled ? "line-through decoration-2" : ""
          }`}
        >
          {booking.eventName}
        </h2>
        <p className="mt-1 font-mono text-xs">{formatDateTime(booking.eventStartTime, now)}</p>
        <p className="mt-3 text-sm">
          {booking.tickets} {label} · {formatMoney(booking.totalPrice)}
        </p>
        <p className="mt-1 font-mono text-xs text-ink-soft">
          Booked {formatDateTime(booking.bookedAt, now)}
        </p>
      </div>

      <div className="relative flex flex-col justify-between gap-3 border-t-2 border-dashed border-ink/40 p-5 sm:w-52 sm:border-t-0 sm:border-l-2">
        <span aria-hidden="true" className={`${NOTCH} -top-2.5 -left-2.5 hidden sm:block`} />
        <span aria-hidden="true" className={`${NOTCH} -bottom-2.5 -left-2.5 hidden sm:block`} />
        <span aria-hidden="true" className={`${NOTCH} -top-2.5 -left-2.5 sm:hidden`} />
        <span aria-hidden="true" className={`${NOTCH} -top-2.5 -right-2.5 sm:hidden`} />

        <Barcode seed={booking.id} />
        {canCancel(booking, now) ? (
          <Button variant="ghost" onClick={() => onCancel(booking)}>
            Cancel booking
          </Button>
        ) : (
          <p className="font-mono text-xs text-ink-soft">
            {cancelled ? "Seats returned" : started ? "Event started" : ""}
          </p>
        )}
      </div>
    </article>
  );
}