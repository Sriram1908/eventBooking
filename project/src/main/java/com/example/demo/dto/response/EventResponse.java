package com.example.demo.dto.response;

import com.example.demo.entity.Event;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Public representation of an event returned by event endpoints.
 */
public record EventResponse(
        Long id,
        String code,
        String name,
        String venue,
        String category,
        Instant startTime,
        BigDecimal ticketPrice,
        int seatsAvailable
) {

    /** Maps an {@link Event} entity to an {@link EventResponse}. */
    public static EventResponse from(Event e) {
        return new EventResponse(
                e.getId(),
                e.getCode(),
                e.getName(),
                e.getVenue(),
                e.getCategory(),
                e.getStartTime(),
                e.getTicketPrice(),
                e.getSeatsAvailable()
        );
    }
}
