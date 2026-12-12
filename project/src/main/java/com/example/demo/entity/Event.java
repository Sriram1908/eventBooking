package com.example.demo.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Ticketed event with unique code, schedule in UTC, pricing, and remaining seat count.
 */
@Entity
@Table(name = "events")
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 150)
    private String venue;

    @Column(nullable = false, length = 30)
    private String category;

    @Column(name = "start_time", nullable = false)
    private Instant startTime;

    @Column(name = "ticket_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal ticketPrice;

    @Column(name = "seats_available", nullable = false)
    private int seatsAvailable;

    /** Required by JPA. */
    protected Event() {
    }

    public Event(String code, String name, String venue, String category,
                 Instant startTime, BigDecimal ticketPrice, int seatsAvailable) {
        this.code = code;
        this.name = name;
        this.venue = venue;
        this.category = category;
        this.startTime = startTime;
        this.ticketPrice = ticketPrice;
        this.seatsAvailable = seatsAvailable;
    }

    public Long getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public String getName() {
        return name;
    }

    public String getVenue() {
        return venue;
    }

    public String getCategory() {
        return category;
    }

    public Instant getStartTime() {
        return startTime;
    }

    public BigDecimal getTicketPrice() {
        return ticketPrice;
    }

    public int getSeatsAvailable() {
        return seatsAvailable;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setVenue(String venue) {
        this.venue = venue;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public void setStartTime(Instant startTime) {
        this.startTime = startTime;
    }

    public void setTicketPrice(BigDecimal ticketPrice) {
        this.ticketPrice = ticketPrice;
    }

    public void setSeatsAvailable(int seatsAvailable) {
        this.seatsAvailable = seatsAvailable;
    }
}
