package com.example.demo.dto.request;

import jakarta.validation.constraints.*;

/**
 * Request payload for registering a new user account.
 */
public record RegisterRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Email @Size(max = 150) String email,
        @NotBlank @Size(min = 8, max = 72) String password
) {
}
