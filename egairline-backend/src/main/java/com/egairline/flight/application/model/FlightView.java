package com.egairline.flight.application.model;

import com.egairline.flight.domain.FlightStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record FlightView(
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
