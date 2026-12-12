package com.example.demo.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;

/**
 * Persistence tests for {@link UserRepository} against MySQL.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class UserRepositoryTest {

    @Autowired
    UserRepository userRepository;

    private User user(String email) {
        return new User("Sri", email, "hashed-password", Role.USER, Instant.now());
    }

    @Test
    void findByEmail_returnsSavedUser() {
        userRepository.save(user("sri@example.com"));

        assertThat(userRepository.findByEmail("sri@example.com")).isPresent();
        assertThat(userRepository.findByEmail("other@example.com")).isEmpty();
    }

    @Test
    void existsByEmail_reflectsWhetherEmailIsTaken() {
        userRepository.save(user("sri@example.com"));

        assertThat(userRepository.existsByEmail("sri@example.com")).isTrue();
        assertThat(userRepository.existsByEmail("nobody@example.com")).isFalse();
    }

    @Test
    void savingDuplicateEmail_isRejectedByDatabase() {
        userRepository.saveAndFlush(user("sri@example.com"));

        assertThatThrownBy(() -> userRepository.saveAndFlush(user("sri@example.com")))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
