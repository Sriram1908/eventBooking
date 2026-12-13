import { useCallback, useMemo, useState } from "react";
import { listEvents, searchEvents } from "../api/events";
import BookDialog from "../components/booking/BookDialog";
import EventFilters from "../components/events/EventFilters";
import EventTicket from "../components/tickets/EventTicket";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import LinkButton from "../components/ui/LinkButton";
import { TicketSkeletons } from "../components/ui/Skeleton";
import { useAsyncData } from "../hooks/useAsyncData";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";
import { useNow } from "../hooks/useNow";
import { useToast } from "../hooks/useToast";
import { EMPTY_FILTERS, hasActiveFilters, toSearchParams } from "../lib/filters";

export default function EventsPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const now = useNow();

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const debounced = useDebounce(filters);
  const params = useMemo(() => toSearchParams(debounced), [debounced]);
  const active = hasActiveFilters(debounced);
  const loader = useCallback(() => (active ? searchEvents(params) : listEvents()), [active, params]);
  const { data: events, error, loading, reload } = useAsyncData(loader);

  const [booking, setBooking] = useState(null); // { event, tickets }

  function handleBooked(result) {
    setBooking(null);
    toast.success(
      `Booked ${result.tickets} ${result.tickets === 1 ? "ticket" : "tickets"} for ${result.eventName}`
    );
    reload();
  }

  const status = loading
    ? events
      ? "Updating…"
      : "Loading events…"
    : error
      ? ""
      : `${events.length} ${events.length === 1 ? "event" : "events"}`;

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-6">
        <p className="font-mono text-xs text-ink-soft">Now booking</p>
        <h1 className="font-display text-4xl font-medium">Upcoming events</h1>
      </header>

      <EventFilters
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(EMPTY_FILTERS)}
        active={active || hasActiveFilters(filters)}
      />

      <p aria-live="polite" className="mt-6 mb-3 min-h-4 font-mono text-xs text-ink-soft">
        {status}
      </p>

      {error && <ErrorState message={error.message} onRetry={reload} />}
      {!error && !events && <TicketSkeletons />}
      {!error && events?.length === 0 && (
        <EmptyState
          title={active ? "No events match those filters" : "No upcoming events"}
          action={
            active ? (
              <Button variant="ghost" onClick={() => setFilters(EMPTY_FILTERS)}>
                Clear filters
              </Button>
            ) : isAdmin ? (
              <LinkButton to="/admin">Open admin</LinkButton>
            ) : null
          }
        >
          {active
            ? "Try a different name or widen the price range."
            : isAdmin
              ? "Create the first one from the admin page."
              : "Check back soon. New events are added regularly."}
        </EmptyState>
      )}
      {!error && events?.length > 0 && (
        <ul className="grid gap-5">
          {events.map((event) => (
            <li key={event.id}>
              <EventTicket
                event={event}
                now={now}
                onBook={(selected, tickets) => setBooking({ event: selected, tickets })}
              />
            </li>
          ))}
        </ul>
      )}

      {booking && (
        <BookDialog
          event={booking.event}
          tickets={booking.tickets}
          onClose={() => setBooking(null)}
          onBooked={handleBooked}
          onFailed={reload}
        />
      )}
    </div>
  );
}