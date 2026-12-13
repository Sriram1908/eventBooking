import { request } from "./client";

export const bookTickets = (eventId, tickets) =>
  request(`/events/${eventId}/book`, { method: "POST", body: { tickets } });

export const getMyBookings = () => request("/bookings/me");

export const cancelBooking = (id) => request(`/bookings/${id}/cancel`, { method: "POST" });