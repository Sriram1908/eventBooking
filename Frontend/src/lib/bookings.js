/** Splits bookings into the three wallet tabs. Upcoming is sorted soonest first. */
export function groupBookings(bookings, now = new Date()) {
  const groups = { upcoming: [], past: [], cancelled: [] };
  for (const booking of bookings) {
    if (booking.status === "CANCELLED") groups.cancelled.push(booking);
    else if (new Date(booking.eventStartTime) > now) groups.upcoming.push(booking);
    else groups.past.push(booking);
  }
  groups.upcoming.sort((a, b) => new Date(a.eventStartTime) - new Date(b.eventStartTime));
  return groups;
}