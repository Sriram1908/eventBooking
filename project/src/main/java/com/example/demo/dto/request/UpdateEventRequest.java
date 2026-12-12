package com.example.demo.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Admin request payload for updating an existing event.
 */
public record UpdateEventRequest(
        @NotBlank @Size(max = 30) String code,
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Size(max = 150) String venue,
        @NotBlank @Size(max = 30) String category,
        @NotNull Instant startTime,
        @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal ticketPrice,
        @NotNull @Min(0) Integer seatsAvailable
) {
}
