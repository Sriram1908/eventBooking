package com.example.demo.dto.response;

import com.example.demo.entity.Booking;
import com.example.demo.entity.BookingStatus;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Public representation of a user's booking.
 */
public record BookingResponse(
        Long id,
        Long eventId,
        String eventName,
        Instant eventStartTime,
        int tickets,
        BigDecimal totalPrice,
        Instant bookedAt,
        BookingStatus status
) {

    /** Maps a {@link Booking} entity to a {@link BookingResponse}. */
    public static BookingResponse from(Booking b) {
        return new BookingResponse(
                b.getId(),
                b.getEvent().getId(),
                b.getEvent().getName(),
                b.getEvent().getStartTime(),
                b.getTickets(),
                b.getTotalPrice(),
                b.getBookedAt(),
                b.getStatus()
        );
    }
}
