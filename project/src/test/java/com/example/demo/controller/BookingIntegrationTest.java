package com.example.demo.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;

/**
 * Integration tests for booking tickets, viewing own bookings, and cancelling bookings.
 */
class BookingIntegrationTest extends ApiTestSupport {

    private long newEventId(String admin, int seats) throws Exception {
        return createEvent(admin, inDays(3), seats).get("id").asLong();
    }

    private JsonNode book(String userToken, long eventId, int tickets) throws Exception {
        MvcResult result = postJson("/api/events/" + eventId + "/book", userToken, Map.of("tickets", tickets))
                .andExpect(status().isCreated()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    @Test
    void book_createsConfirmedBookingWithTotalPriceAndReducesSeats() throws Exception {
        String admin = adminToken();
        String user = userToken();
        long eventId = newEventId(admin, 10);

        postJson("/api/events/" + eventId + "/book", user, Map.of("tickets", 3))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("CONFIRMED"))
                .andExpect(jsonPath("$.tickets").value(3))
                .andExpect(jsonPath("$.totalPrice").value(1500.0))
                .andExpect(jsonPath("$.eventId").value(eventId));

        assertThat(seatsOf(user, eventId)).isEqualTo(7);
    }

    @Test
    void book_withInvalidTicketCount_returns400AndKeepsSeats() throws Exception {
        String user = userToken();
        long eventId = newEventId(adminToken(), 10);
        List<Object> invalidBodies = List.of(
                Map.of("tickets", 0), Map.of("tickets", -2), Map.of("tickets", 1.5), Map.of());

        for (Object body : invalidBodies) {
            postJson("/api/events/" + eventId + "/book", user, body).andExpect(status().isBadRequest());
        }

        assertThat(seatsOf(user, eventId)).isEqualTo(10);
    }

    @Test
    void book_moreThanAvailable_returns400AndKeepsSeats() throws Exception {
        String user = userToken();
        long eventId = newEventId(adminToken(), 5);

        postJson("/api/events/" + eventId + "/book", user, Map.of("tickets", 6))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(containsString("seats")));

        assertThat(seatsOf(user, eventId)).isEqualTo(5);
    }

    @Test
    void book_soldOutEvent_returns400() throws Exception {
        String user = userToken();
        long eventId = newEventId(adminToken(), 2);
        book(user, eventId, 2);

        postJson("/api/events/" + eventId + "/book", user, Map.of("tickets", 1))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(containsString("sold out")));
    }

    @Test
    void book_pastEvent_returns409() throws Exception {
        long pastEventId = createEvent(adminToken(), inDays(-1), 10).get("id").asLong();

        postJson("/api/events/" + pastEventId + "/book", userToken(), Map.of("tickets", 1))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(containsString("already started")));
    }

    @Test
    void book_unknownEvent_returns404() throws Exception {
        postJson("/api/events/999999999/book", userToken(), Map.of("tickets", 1))
                .andExpect(status().isNotFound());
    }

    @Test
    void book_withoutToken_returns401() throws Exception {
        postJson("/api/events/1/book", null, Map.of("tickets", 1)).andExpect(status().isUnauthorized());
    }

    @Test
    void myBookings_returnsOnlyTheLoggedInUsersBookings() throws Exception {
        long eventId = newEventId(adminToken(), 10);
        String alice = userToken();
        String bob = userToken();
        book(alice, eventId, 2);

        getAs("/api/bookings/me", alice)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].eventId").value(eventId))
                .andExpect(jsonPath("$[0].tickets").value(2));
        getAs("/api/bookings/me", bob)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void myBookings_withoutToken_returns401() throws Exception {
        getAs("/api/bookings/me", null).andExpect(status().isUnauthorized());
    }

    @Test
    void cancel_marksCancelledAndReturnsSeats() throws Exception {
        String user = userToken();
        long eventId = newEventId(adminToken(), 10);
        long bookingId = book(user, eventId, 3).get("id").asLong();
        assertThat(seatsOf(user, eventId)).isEqualTo(7);

        postEmpty("/api/bookings/" + bookingId + "/cancel", user)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        assertThat(seatsOf(user, eventId)).isEqualTo(10);
    }

    @Test
    void cancel_twice_returns409AndDoesNotReturnSeatsAgain() throws Exception {
        String user = userToken();
        long eventId = newEventId(adminToken(), 10);
        long bookingId = book(user, eventId, 3).get("id").asLong();
        postEmpty("/api/bookings/" + bookingId + "/cancel", user).andExpect(status().isOk());

        postEmpty("/api/bookings/" + bookingId + "/cancel", user)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(containsString("already cancelled")));

        assertThat(seatsOf(user, eventId)).isEqualTo(10);
    }

    @Test
    void cancel_anotherUsersBooking_returns403() throws Exception {
        String owner = userToken();
        String stranger = userToken();
        long eventId = newEventId(adminToken(), 10);
        long bookingId = book(owner, eventId, 3).get("id").asLong();

        postEmpty("/api/bookings/" + bookingId + "/cancel", stranger).andExpect(status().isForbidden());

        assertThat(seatsOf(owner, eventId)).isEqualTo(7);
    }

    @Test
    void cancel_unknownBooking_returns404() throws Exception {
        postEmpty("/api/bookings/999999999/cancel", userToken()).andExpect(status().isNotFound());
    }

    @Test
    void cancel_withoutToken_returns401() throws Exception {
        postEmpty("/api/bookings/1/cancel", null).andExpect(status().isUnauthorized());
    }
}
