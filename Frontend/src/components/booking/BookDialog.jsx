import { useState } from "react";
import { bookTickets } from "../../api/bookings";
import { formatDateTime, formatMoney } from "../../lib/format";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Dialog from "../ui/Dialog";

function Row({ label, value, strong = false }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={strong ? "font-medium" : ""}>{value}</dd>
    </div>
  );
}

export default function BookDialog({ event, tickets, onClose, onBooked, onFailed }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      onBooked(await bookTickets(event.id, tickets));
    } catch (err) {
      setError(err.message);
      setBusy(false);
      if (err.status !== 0) onFailed(); // seats may have changed: refresh the list behind the dialog
    }
  }

  return (
    <Dialog title="Confirm your booking" onClose={onClose}>
      <dl className="mt-4 space-y-2 font-mono text-sm">
        <Row label="Event" value={event.name} />
        <Row label="Venue" value={event.venue} />
        <Row label="When" value={formatDateTime(event.startTime)} />
        <Row label="Tickets" value={`${tickets} × ${formatMoney(event.ticketPrice)}`} />
        <div className="border-t-2 border-dashed border-ink/40 pt-2">
          <Row label="Total" value={formatMoney(event.ticketPrice * tickets)} strong />
        </div>
      </dl>
      {error && <Alert>{error}</Alert>}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose} disabled={busy}>
          Back
        </Button>
        <Button onClick={confirm} loading={busy}>
          Confirm booking
        </Button>
      </div>
    </Dialog>
  );
}