
package com.example.demo.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.demo.dto.request.EventSearchRequest;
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
import org.springframework.data.domain.Sort;
import org.springframework.test.context.ActiveProfiles;

/**
 * Dynamic query specification tests for {@link EventSpecification} against MySQL.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class EventSpecificationTest {

    static final Instant NOW = Instant.parse("2026-12-14T10:00:00Z");

    @Autowired
    EventRepository eventRepository;

    @Autowired
    BookingRepository bookingRepository;

    @BeforeEach
    void seed() {
        bookingRepository.deleteAll();
        eventRepository.deleteAll();

        eventRepository.save(new Event("ROCK-1", "Rock Night", "Grand Arena", "concert",
                NOW.plus(Duration.ofDays(2)), new BigDecimal("500.00"), 100));

        eventRepository.save(new Event("TECH-1", "Java Conf", "City Hall", "conference",
                NOW.plus(Duration.ofDays(10)), new BigDecimal("2000.00"), 100));

        eventRepository.save(new Event("PAST-1", "Old Concert", "Grand Arena", "concert",
                NOW.minus(Duration.ofDays(3)), new BigDecimal("300.00"), 100));
    }

    private List<String> search(EventSearchRequest criteria) {
        return eventRepository
                .findAll(EventSpecification.from(criteria, NOW), Sort.by("startTime"))
                .stream()
                .map(Event::getCode)
                .toList();
    }

    @Test
    void noFilters_returnsOnlyUpcomingEvents() {
        assertThat(search(new EventSearchRequest(null, null, null, null, null, null, null)))
                .containsExactly("ROCK-1", "TECH-1");
    }

    @Test
    void name_matchesPartialTextIgnoringCase() {
        assertThat(search(new EventSearchRequest("rock", null, null, null, null, null, null)))
                .containsExactly("ROCK-1");
    }

    @Test
    void venue_matchesPartialTextIgnoringCase() {
        assertThat(search(new EventSearchRequest(null, "city", null, null, null, null, null)))
                .containsExactly("TECH-1");
    }

    @Test
    void category_matchesIgnoringCaseAndStillExcludesPastEvents() {
        assertThat(search(new EventSearchRequest(null, null, "CONCERT", null, null, null, null)))
                .containsExactly("ROCK-1");
    }

    @Test
    void priceRange_filtersByMinAndMax() {
        assertThat(search(new EventSearchRequest(null, null, null, null, null,
                new BigDecimal("1000"), null)))
                .containsExactly("TECH-1");

        assertThat(search(new EventSearchRequest(null, null, null, null, null,
                null, new BigDecimal("600"))))
                .containsExactly("ROCK-1");
    }

    @Test
    void dateRange_filtersByStartTime() {
        assertThat(search(new EventSearchRequest(null, null, null,
                NOW.plus(Duration.ofDays(5)),
                NOW.plus(Duration.ofDays(15)), null, null)))
                .containsExactly("TECH-1");
    }
}
