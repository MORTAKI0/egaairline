package com.egairline.flight;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FlightIntegrationTest {

    private static final String DEFAULT_ADMIN_EMAIL = "admin@egairline.com";
    private static final String DEFAULT_ADMIN_PASSWORD = "Admin123!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void readEndpointsSupportListGetAndSearch() throws Exception {
        String adminToken = loginAsAdmin();

        Long parisFlightId = createFlight(adminToken, flightPayload(
                "AT100",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 15, 8, 30),
                LocalDateTime.of(2026, 4, 15, 11, 15)
        ));
        createFlight(adminToken, flightPayload(
                "AT200",
                "CASABLANCA",
                "MADRID",
                LocalDateTime.of(2026, 4, 16, 9, 0),
                LocalDateTime.of(2026, 4, 16, 11, 30)
        ));

        mockMvc.perform(get("/api/v1/flights"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/api/v1/flights/{id}", parisFlightId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(parisFlightId))
                .andExpect(jsonPath("$.flightNumber").value("AT100"));

        mockMvc.perform(get("/api/v1/flights/search")
                        .param("origin", "CASABLANCA")
                        .param("destination", "PARIS")
                        .param("date", "2026-04-15"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(parisFlightId));

        mockMvc.perform(get("/api/v1/flights/search")
                        .param("origin", "CASABLANCA")
                        .param("destination", "PARIS"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(parisFlightId));

        mockMvc.perform(get("/api/v1/flights/search")
                        .param("date", "2026-04-15"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(parisFlightId));
    }

    @Test
    void writeEndpointsRequireAdminRole() throws Exception {
        String clientToken = registerAndLoginClient();

        mockMvc.perform(post("/api/v1/flights")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(flightPayload(
                                "AT300",
                                "CASABLANCA",
                                "PARIS",
                                LocalDateTime.of(2026, 4, 20, 8, 0),
                                LocalDateTime.of(2026, 4, 20, 11, 0)
                        ))))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/flights")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(flightPayload(
                                "AT301",
                                "CASABLANCA",
                                "PARIS",
                                LocalDateTime.of(2026, 4, 21, 8, 0),
                                LocalDateTime.of(2026, 4, 21, 11, 0)
                        ))))
                .andExpect(status().isForbidden());

        String adminToken = loginAsAdmin();
        Long createdFlightId = createFlight(adminToken, flightPayload(
                "AT302",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 22, 8, 0),
                LocalDateTime.of(2026, 4, 22, 11, 0)
        ));

        mockMvc.perform(put("/api/v1/flights/{id}", createdFlightId)
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(flightPayload(
                                "AT302",
                                "CASABLANCA",
                                "LONDON",
                                LocalDateTime.of(2026, 4, 22, 8, 0),
                                LocalDateTime.of(2026, 4, 22, 12, 0)
                        ))))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/v1/flights/{id}", createdFlightId)
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanCreateUpdateAndDeleteFlight() throws Exception {
        String adminToken = loginAsAdmin();

        Long createdFlightId = createFlight(adminToken, flightPayload(
                "AT400",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 25, 8, 0),
                LocalDateTime.of(2026, 4, 25, 11, 0)
        ));

        mockMvc.perform(put("/api/v1/flights/{id}", createdFlightId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(flightPayload(
                                "AT401",
                                "RABAT",
                                "PARIS",
                                LocalDateTime.of(2026, 4, 25, 9, 0),
                                LocalDateTime.of(2026, 4, 25, 12, 30)
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.flightNumber").value("AT401"))
                .andExpect(jsonPath("$.origin").value("RABAT"));

        mockMvc.perform(delete("/api/v1/flights/{id}", createdFlightId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/flights/{id}", createdFlightId))
                .andExpect(status().isNotFound());
    }

    @Test
    void validationFailuresReturnBadRequest() throws Exception {
        String adminToken = loginAsAdmin();
        Map<String, Object> invalidPayload = flightPayload(
                "AT500",
                "CASABLANCA",
                "CASABLANCA",
                LocalDateTime.of(2026, 4, 30, 8, 0),
                LocalDateTime.of(2026, 4, 30, 11, 0)
        );

        mockMvc.perform(post("/api/v1/flights")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidPayload)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_FLIGHT_DATA"));
    }

    private Long createFlight(String token, Map<String, Object> payload) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/flights")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode response = objectMapper.readTree(result.getResponse().getContentAsString());
        return response.get("id").asLong();
    }

    private String loginAsAdmin() throws Exception {
        return login(DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD);
    }

    private String registerAndLoginClient() throws Exception {
        String email = "client-" + UUID.randomUUID() + "@example.com";
        Map<String, String> registrationPayload = Map.of("email", email, "password", "Password123!");

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registrationPayload)))
                .andExpect(status().isCreated());

        return login(email, "Password123!");
    }

    private String login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email, "password", password))))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode response = objectMapper.readTree(result.getResponse().getContentAsString());
        return response.get("token").asText();
    }

    private Map<String, Object> flightPayload(
            String flightNumber,
            String origin,
            String destination,
            LocalDateTime departureTime,
            LocalDateTime arrivalTime
    ) {
        return Map.of(
                "flightNumber", flightNumber,
                "origin", origin,
                "destination", destination,
                "departureTime", departureTime,
                "arrivalTime", arrivalTime,
                "price", new BigDecimal("199.99"),
                "availableSeats", 150,
                "status", "SCHEDULED"
        );
    }
}
