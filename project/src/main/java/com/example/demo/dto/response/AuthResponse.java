package com.example.demo.dto.response;

/**
 * Authentication response containing the JWT access token and user details.
 */
public record AuthResponse(String token, UserResponse user) {
}
