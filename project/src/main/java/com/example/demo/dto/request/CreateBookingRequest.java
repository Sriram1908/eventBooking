package com.example.demo.dto.request;

import jakarta.validation.constraints.*;

/**
 * Request payload for booking tickets for an event.
 */
public record CreateBookingRequest(
        @NotNull @Min(1) Integer tickets
) {
}
