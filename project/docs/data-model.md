# Data Model

## Entities
- **User**: id, name, email (unique), passwordHash, role (USER | ADMIN), createdAt
- **Event**: id, code (unique), name, venue, category, startTime (UTC), ticketPrice, seatsAvailable
- **Booking**: id, user, event, tickets, totalPrice, bookedAt, status (CONFIRMED | CANCELLED)

## Relationships
- User 1 --- * Booking
- Event 1 --- * Booking

## Invariants (must always hold)
- Event code is unique.
- seatsAvailable >= 0.
- Booking.tickets >= 1 and <= seats available at booking time.
- Booking.totalPrice = ticketPrice at booking time x tickets (stored; later price changes don't affect it).
- Cancelled booking returns its tickets to the event; a booking is cancelled at most once.

## Business rules
1. No booking for events that already started.
2. Only the booking's owner can cancel, and only before the event starts.
3. Only ADMIN can create, update, delete events and add seats.