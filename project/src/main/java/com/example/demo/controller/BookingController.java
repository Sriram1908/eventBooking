package com.example.demo.controller;

import com.example.demo.dto.request.CreateBookingRequest;
import com.example.demo.dto.response.BookingResponse;
import com.example.demo.service.BookingService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Protected booking endpoints for booking tickets, viewing own bookings, and cancelling.
 */
@RestController
@RequestMapping("/api")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping("/events/{id}/book")
    public ResponseEntity<BookingResponse> book(@PathVariable Long id,
                                                @Valid @RequestBody CreateBookingRequest request,
                                                Authentication authentication) {
        BookingResponse booking = bookingService.bookTickets(authentication.getName(), id, request.tickets());
        return ResponseEntity.status(HttpStatus.CREATED).body(booking);
    }

    @GetMapping("/bookings/me")
    public List<BookingResponse> myBookings(Authentication authentication) {
        return bookingService.getMyBookings(authentication.getName());
    }

    @PostMapping("/bookings/{id}/cancel")
    public BookingResponse cancel(@PathVariable Long id, Authentication authentication) {
        return bookingService.cancelBooking(authentication.getName(), id);
    }
}
