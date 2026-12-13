import { useMemo, useState } from "react";
import { cancelBooking, getMyBookings } from "../api/bookings";
import BookingTicket from "../components/tickets/BookingTicket";
import Chip from "../components/ui/Chip";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import LinkButton from "../components/ui/LinkButton";
import { TicketSkeletons } from "../components/ui/Skeleton";
import { useAsyncData } from "../hooks/useAsyncData";
import { useNow } from "../hooks/useNow";
import { useToast } from "../hooks/useToast";
import { groupBookings } from "../lib/bookings";

const TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
  { id: "cancelled", label: "Cancelled" },
];

const EMPTY = {
  upcoming: ["No upcoming tickets", "Book an event and your ticket shows up here."],
  past: ["No past events yet", "Tickets for events that have started appear here."],
  cancelled: ["Nothing cancelled", "Cancelled bookings appear here, stamped void."],
};

export default function MyBookingsPage() {
  const toast = useToast();
  const now = useNow();
  const { data, error, loading, reload } = useAsyncData(getMyBookings);
  const [tab, setTab] = useState("upcoming");
  const [cancelling, setCancelling] = useState(null);

  const groups = useMemo(() => groupBookings(data ?? [], now), [data, now]);
  const visible = groups[tab];

  async function confirmCancel() {
    try {
      await cancelBooking(cancelling.id);
    } catch (err) {
      reload(); // the booking or event may have changed; refresh what's behind the dialog
      throw err;
    }
    const count = cancelling.tickets;
    toast.success(`Booking cancelled. ${count} ${count === 1 ? "ticket" : "tickets"} went back on sale.`);
    reload();
  }

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-6">
        <p className="font-mono text-xs text-ink-soft">Your wallet</p>
        <h1 className="font-display text-4xl font-medium">My bookings</h1>
      </header>

      <div role="group" aria-label="Show bookings" className="flex flex-wrap gap-2">
        {TABS.map(({ id, label }) => (
          <Chip key={id} selected={tab === id} onClick={() => setTab(id)}>
            {label} <span className="opacity-70">{groups[id].length}</span>
          </Chip>
        ))}
      </div>

      <div className="mt-6">
        {error && <ErrorState message={error.message} onRetry={reload} />}
        {!error && !data && loading && <TicketSkeletons count={2} />}
        {!error && data && visible.length === 0 && (
          <EmptyState
            title={EMPTY[tab][0]}
            action={tab === "upcoming" ? <LinkButton to="/">Browse events</LinkButton> : null}
          >
            {EMPTY[tab][1]}
          </EmptyState>
        )}
        {!error && visible.length > 0 && (
          <ul className="grid gap-5">
            {visible.map((booking) => (
              <li key={booking.id}>
                <BookingTicket booking={booking} now={now} onCancel={setCancelling} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          confirmLabel="Cancel booking"
          cancelLabel="Keep booking"
          danger
          onClose={() => setCancelling(null)}
          onConfirm={confirmCancel}
        >
          {cancelling.tickets} {cancelling.tickets === 1 ? "ticket" : "tickets"} for{" "}
          <strong>{cancelling.eventName}</strong> will go back on sale. This can't be undone.
        </ConfirmDialog>
      )}
    </div>
  );
}