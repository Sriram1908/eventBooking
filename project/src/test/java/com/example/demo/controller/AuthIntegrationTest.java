package com.example.demo.controller;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import org.junit.jupiter.api.Test;

/**
 * Integration tests for registration, login, and JWT enforcement.
 */
class AuthIntegrationTest extends ApiTestSupport {

    private String newEmail() {
        return unique("new") + "@example.com";
    }

    @Test
    void register_createsUserAndNeverExposesSecrets() throws Exception {
        String email = newEmail();

        postJson("/api/auth/register", null, Map.of("name", "Sri", "email", email, "password", PASSWORD))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("USER"))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void register_ignoresRoleSentByTheClient() throws Exception {
        postJson("/api/auth/register", null,
                Map.of("name", "Sneaky", "email", newEmail(), "password", PASSWORD, "role", "ADMIN"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("USER"));
    }

    @Test
    void register_rejectsDuplicateEmail() throws Exception {
        String email = newEmail();
        Map<String, String> body = Map.of("name", "Sri", "email", email, "password", PASSWORD);
        postJson("/api/auth/register", null, body).andExpect(status().isCreated());

        postJson("/api/auth/register", null, body)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Email already registered"));
    }

    @Test
    void register_rejectsInvalidInputWithFieldDetails() throws Exception {
        postJson("/api/auth/register", null, Map.of("name", "", "email", "not-an-email", "password", "short"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.details").isArray());
    }

    @Test
    void login_returnsTokenAndUser() throws Exception {
        String email = newEmail();
        postJson("/api/auth/register", null, Map.of("name", "Sri", "email", email, "password", PASSWORD))
                .andExpect(status().isCreated());

        postJson("/api/auth/login", null, Map.of("email", email, "password", PASSWORD))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value(email));
    }

    @Test
    void login_rejectsWrongPassword() throws Exception {
        String email = newEmail();
        postJson("/api/auth/register", null, Map.of("name", "Sri", "email", email, "password", PASSWORD))
                .andExpect(status().isCreated());

        postJson("/api/auth/login", null, Map.of("email", email, "password", "WrongPassword1"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    @Test
    void login_rejectsUnknownEmail() throws Exception {
        postJson("/api/auth/login", null, Map.of("email", newEmail(), "password", PASSWORD))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void protectedEndpoint_withoutToken_returns401() throws Exception {
        getAs("/api/events", null)
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void protectedEndpoint_withInvalidToken_returns401() throws Exception {
        getAs("/api/events", "not.a.jwt").andExpect(status().isUnauthorized());
    }
}
