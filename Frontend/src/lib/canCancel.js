export function canCancel(booking, now = new Date()) {
  return (
    booking.status === "CONFIRMED" &&
    new Date(booking.eventStartTime) > now
  );
}