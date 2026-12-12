package com.example.demo.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.demo.entity.Booking;
import com.example.demo.entity.Event;
import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.hibernate.Hibernate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

/**
 * Persistence and eager-fetch tests for {@link BookingRepository} against MySQL.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class BookingRepositoryTest {

    @Autowired BookingRepository bookingRepository;
    @Autowired UserRepository userRepository;
    @Autowired EventRepository eventRepository;
    @Autowired TestEntityManager em;

    private User saveUser(String email) {
        return userRepository.save(new User("Sri", email, "hash", Role.USER, Instant.now()));
    }

    private Event saveEvent(String code) {
        return eventRepository.save(new Event(code, "Rock Night", "Arena", "concert",
                Instant.now().plus(Duration.ofDays(2)), new BigDecimal("500.00"), 50));
    }

    private Booking saveBooking(User user, Event event, Instant bookedAt) {
        return bookingRepository.save(
                new Booking(user, event, 2, new BigDecimal("1000.00"), bookedAt));
    }

    @Test
    void findByUser_returnsOnlyThatUsersBookingsNewestFirst() {
        User me = saveUser("me@example.com");
        User other = saveUser("other@example.com");
        Event event = saveEvent("EV-1");
        Instant now = Instant.now();

        Booking older = saveBooking(me, event, now.minus(Duration.ofHours(2)));
        Booking newer = saveBooking(me, event, now.minus(Duration.ofHours(1)));
        saveBooking(other, event, now);

        em.flush();
        em.clear();

        List<Booking> result = bookingRepository.findByUserIdOrderByBookedAtDesc(me.getId());

        assertThat(result).extracting(Booking::getId)
                .containsExactly(newer.getId(), older.getId());
    }

    @Test
    void findByUser_loadsEventSoResponsesCanBeBuiltWithoutLazyErrors() {
        User me = saveUser("me@example.com");
        saveBooking(me, saveEvent("EV-1"), Instant.now());
        em.flush();
        em.clear();

        Booking booking = bookingRepository.findByUserIdOrderByBookedAtDesc(me.getId()).get(0);

        assertThat(Hibernate.isInitialized(booking.getEvent())).isTrue();
    }

    @Test
    void existsByEventId_isTrueOnlyForEventsThatHaveBookings() {
        User me = saveUser("me@example.com");
        Event booked = saveEvent("EV-1");
        Event unbooked = saveEvent("EV-2");
        saveBooking(me, booked, Instant.now());
        em.flush();

        assertThat(bookingRepository.existsByEventId(booked.getId())).isTrue();
        assertThat(bookingRepository.existsByEventId(unbooked.getId())).isFalse();
    }
}
