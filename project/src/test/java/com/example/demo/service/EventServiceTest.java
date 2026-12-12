package com.example.demo.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.example.demo.dto.request.AddSeatsRequest;
import com.example.demo.dto.request.CreateEventRequest;
import com.example.demo.dto.request.EventSearchRequest;
import com.example.demo.dto.request.UpdateEventRequest;
import com.example.demo.dto.response.EventResponse;
import com.example.demo.entity.Event;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ConflictException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.BookingRepository;
import com.example.demo.repository.EventRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Unit tests for {@link EventService} CRUD, search validation, and seat addition rules.
 */
@ExtendWith(MockitoExtension.class)
class EventServiceTest {

    static final Instant NOW = Instant.parse("2026-12-14T10:00:00Z");
    static final Instant FUTURE = NOW.plus(Duration.ofDays(5));

    @Mock EventRepository eventRepository;
    @Mock BookingRepository bookingRepository;

    EventService service;

    @BeforeEach
    void setUp() {
        service = new EventService(eventRepository, bookingRepository,
                Clock.fixed(NOW, ZoneOffset.UTC));
    }

    private Event existingEvent() {
        Event e = new Event("EV-1", "Rock Night", "Arena", "concert", FUTURE,
                new BigDecimal("500.00"), 100);
        ReflectionTestUtils.setField(e, "id", 10L);
        return e;
    }

    private CreateEventRequest createRequest(String code) {
        return new CreateEventRequest(code, "Rock Night", "Arena", "concert", FUTURE,
                new BigDecimal("500.00"), 100);
    }

    @Test
    void createEvent_savesAndReturnsEvent() {
        when(eventRepository.existsByCode("EV-1")).thenReturn(false);
        when(eventRepository.save(any(Event.class))).thenAnswer(inv -> inv.getArgument(0));

        EventResponse response = service.createEvent(createRequest("EV-1"));

        assertThat(response.code()).isEqualTo("EV-1");
        assertThat(response.seatsAvailable()).isEqualTo(100);
        assertThat(response.ticketPrice()).isEqualByComparingTo("500.00");
    }

    @Test
    void createEvent_rejectsDuplicateCode() {
        when(eventRepository.existsByCode("EV-1")).thenReturn(true);

        assertThatThrownBy(() -> service.createEvent(createRequest("EV-1")))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("already exists");

        verify(eventRepository, never()).save(any());
    }

    @Test
    void listUpcomingEvents_usesCurrentTime() {
        when(eventRepository.findByStartTimeAfterOrderByStartTimeAsc(NOW))
                .thenReturn(List.of(existingEvent()));

        List<EventResponse> result = service.listUpcomingEvents();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).code()).isEqualTo("EV-1");
    }

    @Test
    void searchEvents_rejectsDateRangeWhereFromIsAfterTo() {
        EventSearchRequest criteria = new EventSearchRequest(null, null, null,
                FUTURE.plus(Duration.ofDays(1)), FUTURE, null, null);

        assertThatThrownBy(() -> service.searchEvents(criteria))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("date");
        verifyNoInteractions(eventRepository);
    }

    @Test
    void searchEvents_rejectsPriceRangeWhereMinIsAboveMax() {
        EventSearchRequest criteria = new EventSearchRequest(null, null, null, null, null,
                new BigDecimal("900"), new BigDecimal("100"));

        assertThatThrownBy(() -> service.searchEvents(criteria))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("price");
        verifyNoInteractions(eventRepository);
    }

    @Test
    void updateEvent_changesAllFields() {
        Event event = existingEvent();
        when(eventRepository.findById(10L)).thenReturn(Optional.of(event));
        when(eventRepository.existsByCodeAndIdNot("EV-2", 10L)).thenReturn(false);
        when(eventRepository.save(any(Event.class))).thenAnswer(inv -> inv.getArgument(0));

        EventResponse response = service.updateEvent(10L, new UpdateEventRequest(
                "EV-2", "New Name", "New Venue", "theatre", FUTURE,
                new BigDecimal("750.00"), 80));

        assertThat(response.code()).isEqualTo("EV-2");
        assertThat(response.name()).isEqualTo("New Name");
        assertThat(response.category()).isEqualTo("theatre");
        assertThat(response.seatsAvailable()).isEqualTo(80);
    }

    @Test
    void updateEvent_rejectsCodeUsedByAnotherEvent() {
        when(eventRepository.findById(10L)).thenReturn(Optional.of(existingEvent()));
        when(eventRepository.existsByCodeAndIdNot("TAKEN", 10L)).thenReturn(true);

        assertThatThrownBy(() -> service.updateEvent(10L, new UpdateEventRequest(
                "TAKEN", "Rock Night", "Arena", "concert", FUTURE,
                new BigDecimal("500.00"), 100)))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("already exists");

        verify(eventRepository, never()).save(any());
    }

    @Test
    void updateEvent_failsWhenEventDoesNotExist() {
        when(eventRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.updateEvent(99L, new UpdateEventRequest(
                "EV-1", "Rock Night", "Arena", "concert", FUTURE,
                new BigDecimal("500.00"), 100)))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void deleteEvent_removesEventWithoutBookings() {
        when(eventRepository.existsById(10L)).thenReturn(true);
        when(bookingRepository.existsByEventId(10L)).thenReturn(false);

        service.deleteEvent(10L);

        verify(eventRepository).deleteById(10L);
    }

    @Test
    void deleteEvent_failsWhenEventDoesNotExist() {
        when(eventRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> service.deleteEvent(99L))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(eventRepository, never()).deleteById(anyLong());
    }

    @Test
    void deleteEvent_isRejectedWhenBookingsExist() {
        when(eventRepository.existsById(10L)).thenReturn(true);
        when(bookingRepository.existsByEventId(10L)).thenReturn(true);

        assertThatThrownBy(() -> service.deleteEvent(10L))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("bookings");
        verify(eventRepository, never()).deleteById(anyLong());
    }

    @Test
    void addSeats_incrementsSeatsAtomically() {
        when(eventRepository.existsById(10L)).thenReturn(true);
        when(eventRepository.findById(10L)).thenReturn(Optional.of(existingEvent()));

        EventResponse response = service.addSeats(10L, new AddSeatsRequest(50));

        verify(eventRepository).incrementSeats(10L, 50);
        assertThat(response.id()).isEqualTo(10L);
    }

    @Test
    void addSeats_rejectsNonPositiveSeatCount() {
        assertThatThrownBy(() -> service.addSeats(10L, new AddSeatsRequest(0)))
                .isInstanceOf(BadRequestException.class);
        verifyNoInteractions(eventRepository);
    }

    @Test
    void addSeats_failsWhenEventDoesNotExist() {
        when(eventRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> service.addSeats(99L, new AddSeatsRequest(5)))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(eventRepository, never()).incrementSeats(anyLong(), anyInt());
    }
}
