package com.example.demo.dto.request;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Query criteria bound from search parameters on {@code GET /api/events/search}.
 */
public record EventSearchRequest(
        String name,
        String venue,
        String category,
        Instant from,
        Instant to,
        BigDecimal minPrice,
        BigDecimal maxPrice
) {
}
