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

import com.example.demo.dto.response.BookingResponse;
import com.example.demo.entity.Booking;
import com.example.demo.entity.BookingStatus;
import com.example.demo.entity.Event;
import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ConflictException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.BookingRepository;
import com.example.demo.repository.EventRepository;
import com.example.demo.repository.UserRepository;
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
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Unit tests for {@link BookingService} booking and cancellation business rules.
 */
@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    static final Instant NOW = Instant.parse("2026-12-14T10:00:00Z");
    static final String EMAIL = "sri@example.com";

    @Mock BookingRepository bookingRepository;
    @Mock EventRepository eventRepository;
    @Mock UserRepository userRepository;

    BookingService service;
    User user;

    @BeforeEach
    void setUp() {
        service = new BookingService(bookingRepository, eventRepository, userRepository,
                Clock.fixed(NOW, ZoneOffset.UTC));
        user = new User("Sri", EMAIL, "hash", Role.USER, NOW);
        ReflectionTestUtils.setField(user, "id", 1L);
    }

    private Event event(Instant start, int seats) {
        Event e = new Event("EV-1", "Rock Night", "Arena", "concert", start,
                new BigDecimal("500.00"), seats);
        ReflectionTestUtils.setField(e, "id", 10L);
        return e;
    }

    private Instant inDays(long days) {
        return NOW.plus(Duration.ofDays(days));
    }

    private void givenUserAndEvent(Event event) {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(user));
        when(eventRepository.findById(10L)).thenReturn(Optional.of(event));
    }

    @Test
    void book_storesConfirmedBookingWithPriceSnapshotAndTakesSeats() {
        givenUserAndEvent(event(inDays(2), 50));
        when(eventRepository.decrementSeats(10L, 3)).thenReturn(1);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse response = service.bookTickets(EMAIL, 10L, 3);

        assertThat(response.tickets()).isEqualTo(3);
        assertThat(response.totalPrice()).isEqualByComparingTo("1500.00");
        assertThat(response.status()).isEqualTo(BookingStatus.CONFIRMED);
        assertThat(response.bookedAt()).isEqualTo(NOW);
        verify(eventRepository).decrementSeats(10L, 3);
    }

    @Test
    void book_allowsBookingExactlyAllRemainingSeats() {
        givenUserAndEvent(event(inDays(2), 4));
        when(eventRepository.decrementSeats(10L, 4)).thenReturn(1);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse response = service.bookTickets(EMAIL, 10L, 4);

        assertThat(response.tickets()).isEqualTo(4);
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(ints = {0, -1, -50})
    void book_rejectsTicketCountBelowOne(Integer tickets) {
        assertThatThrownBy(() -> service.bookTickets(EMAIL, 10L, tickets))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("at least 1");

        verifyNoInteractions(eventRepository, bookingRepository, userRepository);
    }

    @Test
    void book_rejectsMoreTicketsThanAvailableAndLeavesSeatsUntouched() {
        givenUserAndEvent(event(inDays(2), 5));

        assertThatThrownBy(() -> service.bookTickets(EMAIL, 10L, 6))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("seats");

        verify(eventRepository, never()).decrementSeats(anyLong(), anyInt());
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void book_rejectsSoldOutEvent() {
        givenUserAndEvent(event(inDays(2), 0));

        assertThatThrownBy(() -> service.bookTickets(EMAIL, 10L, 1))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("sold out");

        verify(bookingRepository, never()).save(any());
    }

    @Test
    void book_rejectsWhenSeatsRunOutBetweenCheckAndUpdate() {
        givenUserAndEvent(event(inDays(2), 5));
        when(eventRepository.decrementSeats(10L, 3)).thenReturn(0);

        assertThatThrownBy(() -> service.bookTickets(EMAIL, 10L, 3))
                .isInstanceOf(BadRequestException.class);

        verify(bookingRepository, never()).save(any());
    }

    @Test
    void book_rejectsEventThatAlreadyStarted() {
        givenUserAndEvent(event(NOW.minus(Duration.ofHours(1)), 50));

        assertThatThrownBy(() -> service.bookTickets(EMAIL, 10L, 1))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("already started");

        verify(eventRepository, never()).decrementSeats(anyLong(), anyInt());
    }

    @Test
    void book_rejectsEventStartingExactlyNow() {
        givenUserAndEvent(event(NOW, 50));

        assertThatThrownBy(() -> service.bookTickets(EMAIL, 10L, 1))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void book_failsWhenEventDoesNotExist() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(user));
        when(eventRepository.findById(10L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.bookTickets(EMAIL, 10L, 1))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void getMyBookings_returnsBookingsOfTheUser() {
        Event event = event(inDays(2), 50);
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(user));
        when(bookingRepository.findByUserIdOrderByBookedAtDesc(1L)).thenReturn(List.of(
                new Booking(user, event, 2, new BigDecimal("1000.00"), NOW),
                new Booking(user, event, 1, new BigDecimal("500.00"), NOW.minusSeconds(60))));

        List<BookingResponse> result = service.getMyBookings(EMAIL);

        assertThat(result).hasSize(2);
        assertThat(result.get(0).tickets()).isEqualTo(2);
    }

    private Booking booking(Instant eventStart) {
        return new Booking(user, event(eventStart, 40), 2, new BigDecimal("1000.00"),
                NOW.minus(Duration.ofDays(1)));
    }

    @Test
    void cancel_marksBookingCancelledAndReturnsTicketsToEvent() {
        Booking booking = booking(inDays(2));
        when(bookingRepository.findById(77L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse response = service.cancelBooking(EMAIL, 77L);

        assertThat(response.status()).isEqualTo(BookingStatus.CANCELLED);
        verify(eventRepository).incrementSeats(10L, 2);
    }

    @Test
    void cancel_isRejectedForAnotherUsersBooking() {
        when(bookingRepository.findById(77L)).thenReturn(Optional.of(booking(inDays(2))));

        assertThatThrownBy(() -> service.cancelBooking("hacker@example.com", 77L))
                .isInstanceOf(AccessDeniedException.class);

        verify(eventRepository, never()).incrementSeats(anyLong(), anyInt());
    }

    @Test
    void cancel_cannotBeDoneTwice() {
        Booking booking = booking(inDays(2));
        booking.cancel();
        when(bookingRepository.findById(77L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> service.cancelBooking(EMAIL, 77L))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("already cancelled");

        verify(eventRepository, never()).incrementSeats(anyLong(), anyInt());
    }

    @Test
    void cancel_isRejectedOnceTheEventHasStarted() {
        when(bookingRepository.findById(77L))
                .thenReturn(Optional.of(booking(NOW.minus(Duration.ofHours(1)))));

        assertThatThrownBy(() -> service.cancelBooking(EMAIL, 77L))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("started");

        verify(eventRepository, never()).incrementSeats(anyLong(), anyInt());
    }

    @Test
    void cancel_failsWhenBookingDoesNotExist() {
        when(bookingRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.cancelBooking(EMAIL, 99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
