package com.example.demo.dto.request;

import jakarta.validation.constraints.*;

/**
 * Admin request payload for adding seats to an event.
 */
public record AddSeatsRequest(
        @NotNull @Min(1) Integer seats
) {
}
