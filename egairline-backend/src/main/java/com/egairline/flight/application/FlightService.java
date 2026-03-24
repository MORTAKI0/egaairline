package com.egairline.flight.application;

import com.egairline.flight.application.command.CreateFlightCommand;
import com.egairline.flight.application.command.UpdateFlightCommand;
import com.egairline.flight.application.exception.FlightDeletionNotAllowedException;
import com.egairline.flight.application.exception.FlightNotFoundException;
import com.egairline.flight.application.exception.InvalidFlightDataException;
import com.egairline.flight.application.model.FlightSearchCriteria;
import com.egairline.flight.application.model.FlightView;
import com.egairline.flight.domain.Flight;
import com.egairline.flight.domain.FlightDeletionGuard;
import com.egairline.flight.domain.FlightRepository;
import com.egairline.flight.domain.FlightStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FlightService {

    private final FlightRepository flightRepository;
    private final FlightDeletionGuard flightDeletionGuard;

    public FlightService(FlightRepository flightRepository, FlightDeletionGuard flightDeletionGuard) {
        this.flightRepository = flightRepository;
        this.flightDeletionGuard = flightDeletionGuard;
    }

    @Transactional
    public FlightView create(CreateFlightCommand command) {
        ValidatedFlightData validatedData = validate(command);
        Flight flight = new Flight(
                validatedData.flightNumber(),
                validatedData.origin(),
                validatedData.destination(),
                validatedData.departureTime(),
                validatedData.arrivalTime(),
                validatedData.price(),
                validatedData.availableSeats(),
                validatedData.status()
        );
        return toView(flightRepository.save(flight));
    }

    @Transactional
    public FlightView update(Long id, UpdateFlightCommand command) {
        Flight flight = getExistingFlight(id);
        ValidatedFlightData validatedData = validate(command);
        flight.update(
                validatedData.flightNumber(),
                validatedData.origin(),
                validatedData.destination(),
                validatedData.departureTime(),
                validatedData.arrivalTime(),
                validatedData.price(),
                validatedData.availableSeats(),
                validatedData.status()
        );
        return toView(flightRepository.save(flight));
    }

    @Transactional
    public void delete(Long id) {
        Flight flight = getExistingFlight(id);
        if (flightDeletionGuard.hasActiveBookings(id)) {
            throw new FlightDeletionNotAllowedException("Flight with id %d has active bookings and cannot be deleted".formatted(id));
        }
        flightRepository.delete(flight);
    }

    @Transactional(readOnly = true)
    public FlightView getById(Long id) {
        return toView(getExistingFlight(id));
    }

    @Transactional(readOnly = true)
    public List<FlightView> list() {
        return flightRepository.findAll().stream()
                .map(this::toView)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FlightView> search(FlightSearchCriteria criteria) {
        return flightRepository.search(
                        normalizeOptionalText(criteria.origin()),
                        normalizeOptionalText(criteria.destination()),
                        criteria.date()
                ).stream()
                .map(this::toView)
                .toList();
    }

    private Flight getExistingFlight(Long id) {
        return flightRepository.findById(id)
                .orElseThrow(() -> new FlightNotFoundException("Flight with id %d was not found".formatted(id)));
    }

    private FlightView toView(Flight flight) {
        return new FlightView(
                flight.getId(),
                flight.getFlightNumber(),
                flight.getOrigin(),
                flight.getDestination(),
                flight.getDepartureTime(),
                flight.getArrivalTime(),
                flight.getPrice(),
                flight.getAvailableSeats(),
                flight.getStatus()
        );
    }

    private ValidatedFlightData validate(CreateFlightCommand command) {
        return validate(
                command.flightNumber(),
                command.origin(),
                command.destination(),
                command.departureTime(),
                command.arrivalTime(),
                command.price(),
                command.availableSeats(),
                command.status()
        );
    }

    private ValidatedFlightData validate(UpdateFlightCommand command) {
        return validate(
                command.flightNumber(),
                command.origin(),
                command.destination(),
                command.departureTime(),
                command.arrivalTime(),
                command.price(),
                command.availableSeats(),
                command.status()
        );
    }

    private ValidatedFlightData validate(
            String flightNumber,
            String origin,
            String destination,
            LocalDateTime departureTime,
            LocalDateTime arrivalTime,
            BigDecimal price,
            Integer availableSeats,
            FlightStatus status
    ) {
        String normalizedFlightNumber = normalizeRequiredText(flightNumber, "Flight number").toUpperCase(Locale.ROOT);
        String normalizedOrigin = normalizeRequiredText(origin, "Origin").toUpperCase(Locale.ROOT);
        String normalizedDestination = normalizeRequiredText(destination, "Destination").toUpperCase(Locale.ROOT);

        if (normalizedOrigin.equals(normalizedDestination)) {
            throw new InvalidFlightDataException("Origin and destination must be different");
        }
        if (departureTime == null) {
            throw new InvalidFlightDataException("Departure time is required");
        }
        if (arrivalTime == null) {
            throw new InvalidFlightDataException("Arrival time is required");
        }
        if (!departureTime.isBefore(arrivalTime)) {
            throw new InvalidFlightDataException("Departure time must be before arrival time");
        }
        if (price == null) {
            throw new InvalidFlightDataException("Price is required");
        }
        if (price.compareTo(BigDecimal.ZERO) < 0) {
            throw new InvalidFlightDataException("Price must be greater than or equal to zero");
        }
        if (availableSeats == null) {
            throw new InvalidFlightDataException("Available seats is required");
        }
        if (availableSeats < 0) {
            throw new InvalidFlightDataException("Available seats must be greater than or equal to zero");
        }
        if (status == null) {
            throw new InvalidFlightDataException("Status is required");
        }

        return new ValidatedFlightData(
                normalizedFlightNumber,
                normalizedOrigin,
                normalizedDestination,
                departureTime,
                arrivalTime,
                price,
                availableSeats,
                status
        );
    }

    private String normalizeRequiredText(String value, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw new InvalidFlightDataException(fieldName + " is required");
        }
        return value.trim();
    }

    private String normalizeOptionalText(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim().toUpperCase(Locale.ROOT);
    }

    private record ValidatedFlightData(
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
}
