package com.example.demo.controller;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/**
 * Integration tests for event CRUD, search, and admin seat-addition endpoints.
 */
class EventIntegrationTest extends ApiTestSupport {

    @Test
    void create_asAdmin_returns201() throws Exception {
        String code = unique("EV");

        postJson("/api/events", adminToken(), eventBody(code, "concert", inDays(3), 100))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.code").value(code))
                .andExpect(jsonPath("$.seatsAvailable").value(100));
    }

    @Test
    void create_asNormalUser_returns403() throws Exception {
        postJson("/api/events", userToken(), eventBody(unique("EV"), "concert", inDays(3), 100))
                .andExpect(status().isForbidden());
    }

    @Test
    void create_withoutToken_returns401() throws Exception {
        postJson("/api/events", null, eventBody(unique("EV"), "concert", inDays(3), 100))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void create_withDuplicateCode_returns409() throws Exception {
        String admin = adminToken();
        Map<String, Object> body = eventBody(unique("EV"), "concert", inDays(3), 100);
        postJson("/api/events", admin, body).andExpect(status().isCreated());

        postJson("/api/events", admin, body)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(containsString("already exists")));
    }

    @Test
    void create_withMissingFields_returns400() throws Exception {
        postJson("/api/events", adminToken(), Map.of("code", unique("EV")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details").isArray());
    }

    @Test
    void list_returnsUpcomingEventsOnly() throws Exception {
        String admin = adminToken();
        long futureId = createEvent(admin, inDays(3), 10).get("id").asLong();
        long pastId = createEvent(admin, inDays(-2), 10).get("id").asLong();

        getAs("/api/events", userToken())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + futureId + ")]").exists())
                .andExpect(jsonPath("$[?(@.id == " + pastId + ")]").doesNotExist());
    }

    @Test
    void search_filtersByCategoryAndPriceRange() throws Exception {
        String admin = adminToken();
        String category = unique("cat");
        Map<String, Object> cheap = new HashMap<>(eventBody(unique("EV"), category, inDays(3), 50));
        cheap.put("ticketPrice", 300);
        Map<String, Object> pricey = new HashMap<>(eventBody(unique("EV"), category, inDays(4), 50));
        pricey.put("ticketPrice", 900);
        postJson("/api/events", admin, cheap).andExpect(status().isCreated());
        postJson("/api/events", admin, pricey).andExpect(status().isCreated());

        getAs("/api/events/search?category=" + category, admin)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
        getAs("/api/events/search?category=" + category + "&minPrice=500", admin)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].ticketPrice").value(900.0));
        getAs("/api/events/search?category=" + category + "&maxPrice=500", admin)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].ticketPrice").value(300.0));
    }

    @Test
    void search_withInvalidDateRange_returns400() throws Exception {
        getAs("/api/events/search?from=2026-12-30T00:00:00Z&to=2026-12-20T00:00:00Z", userToken())
                .andExpect(status().isBadRequest());
    }

    @Test
    void search_withMalformedDate_returns400() throws Exception {
        getAs("/api/events/search?from=yesterday", userToken()).andExpect(status().isBadRequest());
    }

    @Test
    void update_asAdmin_changesTheEvent() throws Exception {
        String admin = adminToken();
        JsonNode created = createEvent(admin, inDays(3), 100);
        Map<String, Object> changed = new HashMap<>(
                eventBody(created.get("code").asText(), "theatre", inDays(6), 80));
        changed.put("name", "Updated Name");

        putJson("/api/events/" + created.get("id").asLong(), admin, changed)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Name"))
                .andExpect(jsonPath("$.category").value("theatre"))
                .andExpect(jsonPath("$.seatsAvailable").value(80));
    }

    @Test
    void update_toACodeUsedByAnotherEvent_returns409() throws Exception {
        String admin = adminToken();
        JsonNode first = createEvent(admin, inDays(3), 10);
        JsonNode second = createEvent(admin, inDays(4), 10);

        putJson("/api/events/" + second.get("id").asLong(), admin,
                eventBody(first.get("code").asText(), "concert", inDays(4), 10))
                .andExpect(status().isConflict());
    }

    @Test
    void update_unknownEvent_returns404() throws Exception {
        putJson("/api/events/999999999", adminToken(),
                eventBody(unique("EV"), "concert", inDays(3), 10))
                .andExpect(status().isNotFound());
    }

    @Test
    void update_asNormalUser_returns403() throws Exception {
        long id = createEvent(adminToken(), inDays(3), 10).get("id").asLong();

        putJson("/api/events/" + id, userToken(), eventBody(unique("EV"), "concert", inDays(3), 10))
                .andExpect(status().isForbidden());
    }

    @Test
    void delete_asAdmin_returns204AndEventDisappears() throws Exception {
        String admin = adminToken();
        long id = createEvent(admin, inDays(3), 10).get("id").asLong();

        deleteAs("/api/events/" + id, admin).andExpect(status().isNoContent());

        getAs("/api/events", admin)
                .andExpect(jsonPath("$[?(@.id == " + id + ")]").doesNotExist());
    }

    @Test
    void delete_asNormalUser_returns403() throws Exception {
        long id = createEvent(adminToken(), inDays(3), 10).get("id").asLong();

        deleteAs("/api/events/" + id, userToken()).andExpect(status().isForbidden());
    }

    @Test
    void delete_eventThatHasBookings_returns409() throws Exception {
        String admin = adminToken();
        long id = createEvent(admin, inDays(3), 10).get("id").asLong();
        postJson("/api/events/" + id + "/book", userToken(), Map.of("tickets", 1))
                .andExpect(status().isCreated());

        deleteAs("/api/events/" + id, admin).andExpect(status().isConflict());
    }

    @Test
    void delete_unknownEvent_returns404() throws Exception {
        deleteAs("/api/events/999999999", adminToken()).andExpect(status().isNotFound());
    }

    @Test
    void addSeats_asAdmin_increasesAvailableSeats() throws Exception {
        String admin = adminToken();
        long id = createEvent(admin, inDays(3), 100).get("id").asLong();

        postJson("/api/events/" + id + "/add-seats", admin, Map.of("seats", 50))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.seatsAvailable").value(150));
    }

    @Test
    void addSeats_asNormalUser_returns403() throws Exception {
        long id = createEvent(adminToken(), inDays(3), 100).get("id").asLong();

        postJson("/api/events/" + id + "/add-seats", userToken(), Map.of("seats", 5))
                .andExpect(status().isForbidden());
    }

    @Test
    void addSeats_withZero_returns400() throws Exception {
        String admin = adminToken();
        long id = createEvent(admin, inDays(3), 100).get("id").asLong();

        postJson("/api/events/" + id + "/add-seats", admin, Map.of("seats", 0))
                .andExpect(status().isBadRequest());
    }
}
