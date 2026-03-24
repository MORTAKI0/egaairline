package com.egairline.flight.web.dto;

import com.egairline.flight.domain.FlightStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record FlightResponse(
        Long id,
        String flightNumber,
        String origin,
        String destination,
        LocalDateTime departureTime,
        LocalDateTime arrivalTime,
        BigDecimal price,
        Integer availableSeats,
        FlightStatus status
) {
}
