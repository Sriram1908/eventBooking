import { request } from "./client";

export const listEvents = () => request("/events");
export const searchEvents = (filters) => request("/events/search", { params: filters });
export const createEvent = (event) => request("/events", { method: "POST", body: event });
export const updateEvent = (id, event) => request(`/events/${id}`, { method: "PUT", body: event });
export const deleteEvent = (id) => request(`/events/${id}`, { method: "DELETE" });
export const addSeats = (id, seats) =>
  request(`/events/${id}/add-seats`, { method: "POST", body: { seats } });