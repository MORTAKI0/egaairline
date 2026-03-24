package com.egairline.booking;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class BookingIntegrationTest {

    private static final String DEFAULT_ADMIN_EMAIL = "admin@egairline.com";
    private static final String DEFAULT_ADMIN_PASSWORD = "Admin123!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void authenticatedUserCanCreateViewAndCancelOwnBooking() throws Exception {
        String adminToken = loginAsAdmin();
        Long flightId = createFlight(adminToken, "AT700", 2);
        String clientToken = registerAndLoginClient();

        Long bookingId = createBooking(clientToken, flightId, "Amine", "El Idrissi");

        mockMvc.perform(get("/api/v1/bookings/me")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(bookingId))
                .andExpect(jsonPath("$[0].status").value("CONFIRMED"));

        mockMvc.perform(get("/api/v1/bookings/{id}", bookingId)
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(bookingId))
                .andExpect(jsonPath("$.flightId").value(flightId));

        mockMvc.perform(post("/api/v1/bookings/{id}/cancel", bookingId)
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"))
                .andExpect(jsonPath("$.cancelledAt").isNotEmpty());

        mockMvc.perform(get("/api/v1/flights/{id}", flightId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availableSeats").value(2));
    }

    @Test
    void adminCanListAllAndCancelViaStatusEndpoint() throws Exception {
        String adminToken = loginAsAdmin();
        Long flightId = createFlight(adminToken, "AT701", 3);
        String clientToken = registerAndLoginClient();
        Long bookingId = createBooking(clientToken, flightId, "Sara", "Bennani");

        mockMvc.perform(get("/api/v1/bookings")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(bookingId));

        mockMvc.perform(patch("/api/v1/bookings/{id}/status", bookingId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "CANCELLED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test
    void bookingAccessIsDeniedForOtherClientsAndFlightDeletionIsBlockedWhileConfirmed() throws Exception {
        String adminToken = loginAsAdmin();
        Long flightId = createFlight(adminToken, "AT702", 3);
        String ownerToken = registerAndLoginClient();
        Long bookingId = createBooking(ownerToken, flightId, "Youssef", "Alaoui");
        String otherClientToken = registerAndLoginClient();

        mockMvc.perform(get("/api/v1/bookings/{id}", bookingId)
                        .header("Authorization", "Bearer " + otherClientToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("BOOKING_ACCESS_DENIED"));

        mockMvc.perform(delete("/api/v1/flights/{id}", flightId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("FLIGHT_DELETION_NOT_ALLOWED"));
    }

    @Test
    void bookingCreationRequiresAuthenticationAndRejectsSoldOutFlights() throws Exception {
        String adminToken = loginAsAdmin();
        Long soldOutFlightId = createFlight(adminToken, "AT703", 0);

        mockMvc.perform(post("/api/v1/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "flightId", soldOutFlightId,
                                "passengerFirstName", "Amine",
                                "passengerLastName", "El Idrissi"
                        ))))
                .andExpect(status().isUnauthorized());

        String clientToken = registerAndLoginClient();

        mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "flightId", soldOutFlightId,
                                "passengerFirstName", "Amine",
                                "passengerLastName", "El Idrissi"
                        ))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("BOOKING_CONFLICT"));
    }

    private Long createBooking(String token, Long flightId, String firstName, String lastName) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "flightId", flightId,
                                "passengerFirstName", firstName,
                                "passengerLastName", lastName
                        ))))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode response = objectMapper.readTree(result.getResponse().getContentAsString());
        return response.get("id").asLong();
    }

    private Long createFlight(String token, String flightNumber, int availableSeats) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/flights")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "flightNumber", flightNumber,
                                "origin", "CASABLANCA",
                                "destination", "PARIS",
                                "departureTime", LocalDateTime.of(2026, 6, 1, 8, 0),
                                "arrivalTime", LocalDateTime.of(2026, 6, 1, 11, 0),
                                "price", new BigDecimal("199.99"),
                                "availableSeats", availableSeats,
                                "status", "SCHEDULED"
                        ))))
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
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", "Password123!"
                        ))))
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
}
