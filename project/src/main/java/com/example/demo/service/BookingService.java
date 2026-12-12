package com.example.demo.service;

import com.example.demo.dto.response.BookingResponse;
import com.example.demo.entity.Booking;
import com.example.demo.entity.BookingStatus;
import com.example.demo.entity.Event;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ConflictException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.BookingRepository;
import com.example.demo.repository.EventRepository;
import com.example.demo.repository.UserRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Business logic for booking tickets, viewing user bookings, and cancelling bookings.
 */
@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final Clock clock;

    public BookingService(BookingRepository bookingRepository, EventRepository eventRepository,
                          UserRepository userRepository, Clock clock) {
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
        this.clock = clock;
    }

    /**
     * Atomically reserves seats and records the booking with a price snapshot in one transaction.
     */
    @Transactional
    public BookingResponse bookTickets(String userEmail, Long eventId, Integer tickets) {
        if (tickets == null || tickets < 1) {
            throw new BadRequestException("Number of tickets must be a whole number of at least 1");
        }
        User user = findUser(userEmail);
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + eventId));

        Instant now = Instant.now(clock);
        if (!event.getStartTime().isAfter(now)) {
            throw new ConflictException("This event has already started and can no longer be booked");
        }
        if (event.getSeatsAvailable() == 0) {
            throw new BadRequestException("This event is sold out");
        }
        if (tickets > event.getSeatsAvailable()) {
            throw new BadRequestException("Only " + event.getSeatsAvailable()
                    + " seats available, but " + tickets + " tickets requested");
        }
        // Guarded UPDATE protects against concurrent requests taking the remaining seats.
        if (eventRepository.decrementSeats(eventId, tickets) == 0) {
            throw new BadRequestException("Not enough seats available for " + tickets + " tickets");
        }

        BigDecimal total = event.getTicketPrice().multiply(BigDecimal.valueOf(tickets));
        Booking booking = bookingRepository.save(new Booking(user, event, tickets, total, now));
        return BookingResponse.from(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String userEmail) {
        User user = findUser(userEmail);
        return bookingRepository.findByUserIdOrderByBookedAtDesc(user.getId())
                .stream().map(BookingResponse::from).toList();
    }

    @Transactional
    public BookingResponse cancelBooking(String userEmail, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        if (!booking.getUser().getEmail().equals(userEmail)) {
            throw new AccessDeniedException("You can only cancel your own bookings");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new ConflictException("Booking is already cancelled");
        }
        if (!booking.getEvent().getStartTime().isAfter(Instant.now(clock))) {
            throw new ConflictException("Booking cannot be cancelled because the event has started");
        }

        booking.cancel();
        Booking saved = bookingRepository.save(booking);
        eventRepository.incrementSeats(booking.getEvent().getId(), booking.getTickets());
        return BookingResponse.from(saved);
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }
}
