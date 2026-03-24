package com.egairline.flight.application.command;

import com.egairline.flight.domain.FlightStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record UpdateFlightCommand(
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
