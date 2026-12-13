
package com.example.demo.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.demo.entity.Event;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.test.context.ActiveProfiles;

/**
 * Persistence and atomic seat-update tests for {@link EventRepository} against MySQL.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class EventRepositoryTest {

    @Autowired
    EventRepository eventRepository;

    @Autowired
    BookingRepository bookingRepository;

    @BeforeEach
    void cleanDatabase() {
        bookingRepository.deleteAll();
        eventRepository.deleteAll();
    }

    private Event event(String code, Instant start, int seats) {
        return new Event(code, "Rock Night", "Arena", "concert", start,
                new BigDecimal("500.00"), seats);
    }

    private Instant inDays(long days) {
        return Instant.now().plus(Duration.ofDays(days));
    }

    private int seatsOf(Long id) {
        return eventRepository.findById(id).orElseThrow().getSeatsAvailable();
    }

    @Test
    void existsByCode_detectsDuplicateCodes() {
        eventRepository.save(event("EV-1", inDays(1), 10));

        assertThat(eventRepository.existsByCode("EV-1")).isTrue();
        assertThat(eventRepository.existsByCode("EV-2")).isFalse();
    }

    @Test
    void existsByCodeAndIdNot_ignoresTheEventBeingUpdated() {
        Event saved = eventRepository.save(event("EV-1", inDays(1), 10));

        assertThat(eventRepository.existsByCodeAndIdNot("EV-1", saved.getId())).isFalse();
        assertThat(eventRepository.existsByCodeAndIdNot("EV-1", saved.getId() + 999)).isTrue();
    }

    @Test
    void findUpcoming_returnsOnlyFutureEventsSoonestFirst() {
        eventRepository.save(event("PAST", inDays(-1), 10));
        eventRepository.save(event("LATER", inDays(5), 10));
        eventRepository.save(event("SOON", inDays(1), 10));

        List<Event> upcoming =
                eventRepository.findByStartTimeAfterOrderByStartTimeAsc(Instant.now());

        assertThat(upcoming).extracting(Event::getCode).containsExactly("SOON", "LATER");
    }

    @Test
    void decrementSeats_reducesSeatsWhenEnoughAvailable() {
        Event saved = eventRepository.save(event("EV-1", inDays(1), 10));

        int updatedRows = eventRepository.decrementSeats(saved.getId(), 3);

        assertThat(updatedRows).isEqualTo(1);
        assertThat(seatsOf(saved.getId())).isEqualTo(7);
    }

    @Test
    void decrementSeats_allowsBookingExactlyAllRemainingSeats() {
        Event saved = eventRepository.save(event("EV-1", inDays(1), 10));

        int updatedRows = eventRepository.decrementSeats(saved.getId(), 10);

        assertThat(updatedRows).isEqualTo(1);
        assertThat(seatsOf(saved.getId())).isZero();
    }

    @Test
    void decrementSeats_changesNothingWhenNotEnoughSeats() {
        Event saved = eventRepository.save(event("EV-1", inDays(1), 10));

        int updatedRows = eventRepository.decrementSeats(saved.getId(), 11);

        assertThat(updatedRows).isZero();
        assertThat(seatsOf(saved.getId())).isEqualTo(10);
    }

    @Test
    void incrementSeats_addsSeatsBack() {
        Event saved = eventRepository.save(event("EV-1", inDays(1), 10));

        int updatedRows = eventRepository.incrementSeats(saved.getId(), 4);

        assertThat(updatedRows).isEqualTo(1);
        assertThat(seatsOf(saved.getId())).isEqualTo(14);
    }
}
