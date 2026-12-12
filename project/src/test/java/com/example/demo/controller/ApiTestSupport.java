package com.example.demo.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Shared base class for full-stack MockMvc integration tests against MySQL.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
abstract class ApiTestSupport {

    protected static final String PASSWORD = "Password123";

    @Autowired protected MockMvc mockMvc;
    @Autowired protected ObjectMapper objectMapper;
    @Value("${app.admin.email}") private String adminEmail;
    @Value("${app.admin.password}") private String adminPassword;

    protected static Instant inDays(long days) {
        return Instant.now().plus(Duration.ofDays(days));
    }

    protected String unique(String prefix) {
        return prefix + "-" + UUID.randomUUID().toString().substring(0, 8);
    }

    protected String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }

    protected MockHttpServletRequestBuilder withAuth(MockHttpServletRequestBuilder builder, String token) {
        return token == null ? builder : builder.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
    }

    protected ResultActions postJson(String url, String token, Object body) throws Exception {
        return mockMvc.perform(withAuth(post(url), token)
                .contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    protected ResultActions putJson(String url, String token, Object body) throws Exception {
        return mockMvc.perform(withAuth(put(url), token)
                .contentType(MediaType.APPLICATION_JSON).content(json(body)));
    }

    protected ResultActions postEmpty(String url, String token) throws Exception {
        return mockMvc.perform(withAuth(post(url), token));
    }

    protected ResultActions getAs(String url, String token) throws Exception {
        return mockMvc.perform(withAuth(get(url), token));
    }

    protected ResultActions deleteAs(String url, String token) throws Exception {
        return mockMvc.perform(withAuth(delete(url), token));
    }

    protected String login(String email, String password) throws Exception {
        MvcResult result = postJson("/api/auth/login", null,
                Map.of("email", email, "password", password))
                .andExpect(status().isOk()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    /** Registers a fresh user and returns that user's JWT. */
    protected String userToken() throws Exception {
        String email = unique("user") + "@example.com";
        postJson("/api/auth/register", null,
                Map.of("name", "Test User", "email", email, "password", PASSWORD))
                .andExpect(status().isCreated());
        return login(email, PASSWORD);
    }

    protected String adminToken() throws Exception {
        return login(adminEmail, adminPassword);
    }

    protected Map<String, Object> eventBody(String code, String category, Instant start, int seats) {
        return Map.of("code", code, "name", "Rock Night", "venue", "Grand Arena",
                "category", category, "startTime", start.toString(),
                "ticketPrice", 500, "seatsAvailable", seats);
    }

    protected JsonNode createEvent(String adminToken, Instant start, int seats) throws Exception {
        MvcResult result = postJson("/api/events", adminToken,
                eventBody(unique("EV"), "concert", start, seats))
                .andExpect(status().isCreated()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    /** Reads an event's current available seats from the upcoming-events endpoint. */
    protected int seatsOf(String token, long eventId) throws Exception {
        MvcResult result = getAs("/api/events", token).andExpect(status().isOk()).andReturn();
        for (JsonNode event : objectMapper.readTree(result.getResponse().getContentAsString())) {
            if (event.get("id").asLong() == eventId) {
                return event.get("seatsAvailable").asInt();
            }
        }
        throw new AssertionError("Event " + eventId + " is not in the upcoming list");
    }
}
