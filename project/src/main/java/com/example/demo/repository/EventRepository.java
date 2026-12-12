package com.example.demo.repository;

import com.example.demo.entity.Event;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Persistence operations for {@link Event} entities, including atomic seat updates.
 */
public interface EventRepository extends JpaRepository<Event, Long>, JpaSpecificationExecutor<Event> {

    boolean existsByCode(String code);

    /** Used on update so the event's own code does not count as a duplicate. */
    boolean existsByCodeAndIdNot(String code, Long id);

    List<Event> findByStartTimeAfterOrderByStartTimeAsc(Instant now);

    /**
     * Atomically reserves seats when enough remain, preventing overselling under concurrency.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("UPDATE Event e SET e.seatsAvailable = e.seatsAvailable - :n "
            + "WHERE e.id = :id AND e.seatsAvailable >= :n")
    int decrementSeats(@Param("id") Long id, @Param("n") int n);

    /** Returns seats on cancellation or when an admin adds capacity. */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("UPDATE Event e SET e.seatsAvailable = e.seatsAvailable + :n WHERE e.id = :id")
    int incrementSeats(@Param("id") Long id, @Param("n") int n);
}
