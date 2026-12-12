package com.example.demo.dto.request;

import jakarta.validation.constraints.*;

/**
 * Request payload for authenticating an existing user.
 */
public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
) {
}
