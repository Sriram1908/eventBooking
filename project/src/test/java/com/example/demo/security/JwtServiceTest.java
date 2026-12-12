package com.example.demo.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

/**
 * Unit tests for {@link JwtService} token signing, expiry, and verification.
 */
class JwtServiceTest {

    static final String SECRET = "unit-test-secret-unit-test-secret-unit-test";
    static final String OTHER_SECRET = "another-secret-another-secret-another-secret";
    static final Instant NOW = Instant.parse("2026-12-14T10:00:00Z");

    private final User user = new User("Sri", "sri@example.com", "hash", Role.USER, NOW);

    private JwtService serviceAt(String secret, Instant now) {
        return new JwtService(secret, 60, Clock.fixed(now, ZoneOffset.UTC));
    }

    @Test
    void generatedToken_containsTheUsersEmail() {
        JwtService service = serviceAt(SECRET, NOW);

        String token = service.generateToken(user);

        assertThat(service.extractEmail(token)).isEqualTo("sri@example.com");
    }

    @Test
    void token_isStillValidJustBeforeExpiry() {
        String token = serviceAt(SECRET, NOW).generateToken(user);

        JwtService later = serviceAt(SECRET, NOW.plus(Duration.ofMinutes(59)));

        assertThat(later.extractEmail(token)).isEqualTo("sri@example.com");
    }

    @Test
    void token_isRejectedAfterExpiry() {
        String token = serviceAt(SECRET, NOW).generateToken(user);

        JwtService later = serviceAt(SECRET, NOW.plus(Duration.ofMinutes(61)));

        assertThatThrownBy(() -> later.extractEmail(token)).isInstanceOf(ExpiredJwtException.class);
    }

    @Test
    void token_signedWithAnotherSecretIsRejected() {
        String forged = serviceAt(OTHER_SECRET, NOW).generateToken(user);

        assertThatThrownBy(() -> serviceAt(SECRET, NOW).extractEmail(forged))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void garbageToken_isRejected() {
        assertThatThrownBy(() -> serviceAt(SECRET, NOW).extractEmail("not.a.jwt"))
                .isInstanceOf(JwtException.class);
    }
}
