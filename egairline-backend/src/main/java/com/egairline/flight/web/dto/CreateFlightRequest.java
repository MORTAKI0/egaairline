package com.egairline.flight.web.dto;

import com.egairline.flight.domain.FlightStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CreateFlightRequest(
        @NotBlank @Size(max = 20) String flightNumber,
        @NotBlank @Size(max = 100) String origin,
        @NotBlank @Size(max = 100) String destination,
        @NotNull LocalDateTime departureTime,
        @NotNull LocalDateTime arrivalTime,
        @NotNull @DecimalMin("0.0") BigDecimal price,
        @NotNull @PositiveOrZero Integer availableSeats,
        @NotNull FlightStatus status
) {
}
