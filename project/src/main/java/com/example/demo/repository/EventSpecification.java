package com.example.demo.repository;

import com.example.demo.dto.request.EventSearchRequest;
import com.example.demo.entity.Event;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;

/**
 * Builds the dynamic WHERE clause for upcoming event search from supplied filters.
 */
public final class EventSpecification {

    private EventSpecification() {
    }

    public static Specification<Event> from(EventSearchRequest criteria, Instant now) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Search only covers upcoming events, matching the dashboard.
            predicates.add(cb.greaterThan(root.<Instant>get("startTime"), now));

            if (hasText(criteria.name())) {
                predicates.add(cb.like(cb.lower(root.<String>get("name")),
                        "%" + criteria.name().trim().toLowerCase() + "%"));
            }
            if (hasText(criteria.venue())) {
                predicates.add(cb.like(cb.lower(root.<String>get("venue")),
                        "%" + criteria.venue().trim().toLowerCase() + "%"));
            }
            if (hasText(criteria.category())) {
                predicates.add(cb.equal(cb.lower(root.<String>get("category")),
                        criteria.category().trim().toLowerCase()));
            }
            if (criteria.from() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.<Instant>get("startTime"), criteria.from()));
            }
            if (criteria.to() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.<Instant>get("startTime"), criteria.to()));
            }
            if (criteria.minPrice() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.<BigDecimal>get("ticketPrice"), criteria.minPrice()));
            }
            if (criteria.maxPrice() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.<BigDecimal>get("ticketPrice"), criteria.maxPrice()));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
