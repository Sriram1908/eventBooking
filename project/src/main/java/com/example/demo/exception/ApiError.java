package com.example.demo.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;

/**
 * Uniform JSON error payload returned by every failing request.
 */
@JsonInclude(JsonInclude.Include.NON_EMPTY)
public record ApiError(int status, String error, String message, List<String> details, Instant timestamp) {

    public static ApiError of(HttpStatus status, String message) {
        return of(status, message, List.of());
    }

    public static ApiError of(HttpStatus status, String message, List<String> details) {
        return new ApiError(status.value(), status.getReasonPhrase(), message, details, Instant.now());
    }
}
