import { fromDatetimeLocal, toDatetimeLocal } from "./dates";

export const EMPTY_EVENT_FORM = {
  code: "",
  name: "",
  venue: "",
  category: "",
  startTime: "",
  ticketPrice: "",
  seatsAvailable: "",
};

/** API event to form values (everything a string, time in the browser's local zone). */
export function eventToForm(event) {
  return {
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startTime: toDatetimeLocal(event.startTime),
    ticketPrice: String(event.ticketPrice),
    seatsAvailable: String(event.seatsAvailable),
  };
}

/** Validated form values to the request body of POST/PUT /api/events. */
export function formToPayload(values) {
  return {
    code: values.code.trim(),
    name: values.name.trim(),
    venue: values.venue.trim(),
    category: values.category.trim(),
    startTime: fromDatetimeLocal(values.startTime),
    ticketPrice: Number(values.ticketPrice),
    seatsAvailable: Number.parseInt(values.seatsAvailable, 10),
  };
}