package com.example.demo.repository;

import com.example.demo.entity.Booking;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence operations for {@link Booking} entities.
 */
public interface BookingRepository extends JpaRepository<Booking, Long> {

    /** Fetches the event together with each booking to avoid N+1 queries and lazy-loading errors. */
    @EntityGraph(attributePaths = "event")
    List<Booking> findByUserIdOrderByBookedAtDesc(Long userId);

    boolean existsByEventId(Long eventId);
}
