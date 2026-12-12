package com.example.demo.dto.response;

import com.example.demo.entity.Role;
import com.example.demo.entity.User;

/**
 * Public user representation returned by authentication endpoints.
 */
public record UserResponse(Long id, String name, String email, Role role) {

    /** Maps a {@link User} entity to a {@link UserResponse}. */
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole());
    }
}
