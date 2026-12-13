import { useState } from "react";
import { addSeats, createEvent, deleteEvent, listEvents, updateEvent } from "../api/events";
import AddSeatsDialog from "../components/admin/AddSeatsDialog";
import EventFormDialog from "../components/admin/EventFormDialog";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import { Skeleton } from "../components/ui/Skeleton";
import { useAsyncData } from "../hooks/useAsyncData";
import { useToast } from "../hooks/useToast";
import { formatDateTime, formatMoney } from "../lib/format";

function RowAction({ label, onClick, danger = false, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`rounded px-2 py-1 text-xs hover:bg-paper/15 ${danger ? "text-coral" : ""}`}
    >
      {children}
    </button>
  );
}

export default function AdminPage() {
  const toast = useToast();
  const { data: events, error, loading, reload } = useAsyncData(listEvents);
  const [dialog, setDialog] = useState(null); // { type: "create" | "edit" | "seats" | "delete", event? }
  const close = () => setDialog(null);

  async function saveEvent(payload, existing) {
    if (existing) {
      // PUT replaces the seat count, so re-read it right before saving to avoid
      // overwriting seats that were booked while the form was open.
      const fresh = (await listEvents()).find((e) => e.id === existing.id);
      await updateEvent(existing.id, {
        ...payload,
        seatsAvailable: fresh?.seatsAvailable ?? existing.seatsAvailable,
      });
      toast.success(`Saved changes to ${payload.name}`);
    } else {
      await createEvent(payload);
      toast.success(`Created ${payload.name}`);
    }
    reload();
  }

  async function addSeatsTo(event, seats) {
    await addSeats(event.id, seats);
    toast.success(`Added ${seats} ${seats === 1 ? "seat" : "seats"} to ${event.name}`);
    reload();
  }

  async function removeEvent(event) {
    await deleteEvent(event.id);
    toast.success(`Deleted ${event.name}`);
    reload();
  }

  const seatsOnSale = events?.reduce((sum, e) => sum + e.seatsAvailable, 0) ?? 0;

  return (
    <section className="rounded-lg bg-backstage p-4 text-paper sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-amber">Backstage</p>
          <h1 className="font-display text-4xl font-medium">Event admin</h1>
        </div>
        <Button variant="accent" onClick={() => setDialog({ type: "create" })}>
          New event
        </Button>
      </header>

      {events && (
        <dl className="mt-6 grid grid-cols-2 gap-4 sm:max-w-md">
          <div className="rounded border border-paper/20 p-3">
            <dt className="font-mono text-xs text-paper/60">Upcoming events</dt>
            <dd className="font-display text-3xl">{events.length}</dd>
          </div>
          <div className="rounded border border-paper/20 p-3">
            <dt className="font-mono text-xs text-paper/60">Seats on sale</dt>
            <dd className="font-display text-3xl">{seatsOnSale}</dd>
          </div>
        </dl>
      )}

      <div className="mt-6">
        {error && <ErrorState message={error.message} onRetry={reload} />}
        {!error && !events && loading && <Skeleton className="h-48 w-full" />}
        {!error && events?.length === 0 && (
          <EmptyState title="No upcoming events">Create one to get the box office open.</EmptyState>
        )}
        {!error && events?.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] text-left font-mono text-sm">
              <thead className="text-xs text-paper/60">
                <tr>
                  <th className="py-2 pr-3 font-normal">Code</th>
                  <th className="py-2 pr-3 font-normal">Event</th>
                  <th className="py-2 pr-3 font-normal">Starts</th>
                  <th className="py-2 pr-3 font-normal">Price</th>
                  <th className="py-2 pr-3 font-normal">Seats</th>
                  <th className="py-2 font-normal">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper/15">
                {events.map((event) => (
                  <tr key={event.id}>
                    <td className="py-3 pr-3 text-amber">{event.code}</td>
                    <td className="py-3 pr-3 font-sans text-base">
                      {event.name}
                      <div className="font-mono text-xs text-paper/60">{event.venue}</div>
                    </td>
                    <td className="py-3 pr-3">{formatDateTime(event.startTime)}</td>
                    <td className="py-3 pr-3">{formatMoney(event.ticketPrice)}</td>
                    <td className="py-3 pr-3">{event.seatsAvailable}</td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <RowAction label={`Edit ${event.name}`} onClick={() => setDialog({ type: "edit", event })}>
                        Edit
                      </RowAction>
                      <RowAction label={`Add seats to ${event.name}`} onClick={() => setDialog({ type: "seats", event })}>
                        Add seats
                      </RowAction>
                      <RowAction label={`Delete ${event.name}`} danger onClick={() => setDialog({ type: "delete", event })}>
                        Delete
                      </RowAction>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {dialog?.type === "create" && <EventFormDialog onSave={saveEvent} onClose={close} />}
      {dialog?.type === "edit" && (
        <EventFormDialog event={dialog.event} onSave={saveEvent} onClose={close} />
      )}
      {dialog?.type === "seats" && (
        <AddSeatsDialog
          event={dialog.event}
          onSubmit={(seats) => addSeatsTo(dialog.event, seats)}
          onClose={close}
        />
      )}
      {dialog?.type === "delete" && (
        <ConfirmDialog
          title="Delete this event?"
          confirmLabel="Delete event"
          cancelLabel="Keep event"
          danger
          onConfirm={() => removeEvent(dialog.event)}
          onClose={close}
        >
          <strong>{dialog.event.name}</strong> will be removed. Events that already have bookings
          can't be deleted.
        </ConfirmDialog>
      )}
    </section>
  );
}