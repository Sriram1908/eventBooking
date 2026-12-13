export const LOW_SEATS_THRESHOLD = 10;

/** available | low | soldOut | started. "started" wins: a past event is closed whatever its seats. */
export function ticketState(event, now = new Date()) {
  if (new Date(event.startTime) <= now) return "started";
  if (event.seatsAvailable === 0) return "soldOut";
  if (event.seatsAvailable <= LOW_SEATS_THRESHOLD) return "low";
  return "available";
}

export const canBook = (state) => state === "available" || state === "low";