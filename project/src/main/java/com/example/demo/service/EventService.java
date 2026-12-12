package com.example.demo.service;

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
import com.example.demo.repository.EventSpecification;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Business logic for event management, listing upcoming events, searching, and seat capacity updates.
 */
@Service
public class EventService {

    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final Clock clock;

    public EventService(EventRepository eventRepository, BookingRepository bookingRepository, Clock clock) {
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.clock = clock;
    }

    @Transactional
    public EventResponse createEvent(CreateEventRequest request) {
        String code = request.code().trim();
        if (eventRepository.existsByCode(code)) {
            throw new ConflictException("Event code already exists: " + code);
        }
        Event event = new Event(code, request.name().trim(), request.venue().trim(),
                request.category().trim(), request.startTime(), request.ticketPrice(),
                request.seatsAvailable());
        return EventResponse.from(eventRepository.save(event));
    }

    @Transactional(readOnly = true)
    public List<EventResponse> listUpcomingEvents() {
        return eventRepository.findByStartTimeAfterOrderByStartTimeAsc(Instant.now(clock))
                .stream().map(EventResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<EventResponse> searchEvents(EventSearchRequest criteria) {
        if (criteria.from() != null && criteria.to() != null && criteria.from().isAfter(criteria.to())) {
            throw new BadRequestException("Invalid date range: 'from' must not be after 'to'");
        }
        if (criteria.minPrice() != null && criteria.maxPrice() != null
                && criteria.minPrice().compareTo(criteria.maxPrice()) > 0) {
            throw new BadRequestException("Invalid price range: 'minPrice' must not exceed 'maxPrice'");
        }
        return eventRepository
                .findAll(EventSpecification.from(criteria, Instant.now(clock)), Sort.by("startTime").ascending())
                .stream().map(EventResponse::from).toList();
    }

    @Transactional
    public EventResponse updateEvent(Long id, UpdateEventRequest request) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + id));
        String code = request.code().trim();
        if (eventRepository.existsByCodeAndIdNot(code, id)) {
            throw new ConflictException("Event code already exists: " + code);
        }
        event.setCode(code);
        event.setName(request.name().trim());
        event.setVenue(request.venue().trim());
        event.setCategory(request.category().trim());
        event.setStartTime(request.startTime());
        event.setTicketPrice(request.ticketPrice());
        event.setSeatsAvailable(request.seatsAvailable());
        return EventResponse.from(eventRepository.save(event));
    }

    @Transactional
    public void deleteEvent(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new ResourceNotFoundException("Event not found: " + id);
        }
        if (bookingRepository.existsByEventId(id)) {
            throw new ConflictException("Event has bookings and cannot be deleted");
        }
        eventRepository.deleteById(id);
    }

    @Transactional
    public EventResponse addSeats(Long id, AddSeatsRequest request) {
        if (request.seats() == null || request.seats() < 1) {
            throw new BadRequestException("Seats to add must be a whole number of at least 1");
        }
        if (!eventRepository.existsById(id)) {
            throw new ResourceNotFoundException("Event not found: " + id);
        }
        eventRepository.incrementSeats(id, request.seats());
        return EventResponse.from(eventRepository.findById(id).orElseThrow());
    }
}
