package com.egairline.flight.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class FlightServiceTest {

    @Mock
    private FlightRepository flightRepository;

    @Mock
    private FlightDeletionGuard flightDeletionGuard;

    private FlightService flightService;

    @BeforeEach
    void setUp() {
        flightService = new FlightService(flightRepository, flightDeletionGuard);
    }

    @Test
    void createSuccess() {
        when(flightRepository.save(any(Flight.class))).thenAnswer(invocation -> {
            Flight savedFlight = invocation.getArgument(0);
            ReflectionTestUtils.setField(savedFlight, "id", 1L);
            return savedFlight;
        });

        FlightView result = flightService.create(new CreateFlightCommand(
                "at100",
                "Casablanca",
                "Paris",
                LocalDateTime.of(2026, 4, 15, 8, 30),
                LocalDateTime.of(2026, 4, 15, 11, 15),
                new BigDecimal("199.99"),
                150,
                FlightStatus.SCHEDULED
        ));

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.flightNumber()).isEqualTo("AT100");
        assertThat(result.origin()).isEqualTo("CASABLANCA");
        assertThat(result.destination()).isEqualTo("PARIS");
        assertThat(result.price()).isEqualByComparingTo("199.99");
    }

    @Test
    void createInvalidData() {
        assertThatThrownBy(() -> flightService.create(new CreateFlightCommand(
                "AT100",
                "Paris",
                "Paris",
                LocalDateTime.of(2026, 4, 15, 8, 30),
                LocalDateTime.of(2026, 4, 15, 11, 15),
                new BigDecimal("199.99"),
                150,
                FlightStatus.SCHEDULED
        )))
                .isInstanceOf(InvalidFlightDataException.class)
                .hasMessage("Origin and destination must be different");

        verify(flightRepository, never()).save(any(Flight.class));
    }

    @Test
    void updateSuccess() {
        Flight existingFlight = new Flight(
                "AT100",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 15, 8, 30),
                LocalDateTime.of(2026, 4, 15, 11, 15),
                new BigDecimal("199.99"),
                150,
                FlightStatus.SCHEDULED
        );
        ReflectionTestUtils.setField(existingFlight, "id", 5L);

        when(flightRepository.findById(5L)).thenReturn(Optional.of(existingFlight));
        when(flightRepository.save(existingFlight)).thenReturn(existingFlight);

        FlightView result = flightService.update(5L, new UpdateFlightCommand(
                "AT101",
                "Rabat",
                "Madrid",
                LocalDateTime.of(2026, 4, 16, 9, 0),
                LocalDateTime.of(2026, 4, 16, 12, 0),
                new BigDecimal("249.50"),
                120,
                FlightStatus.DELAYED
        ));

        assertThat(result.id()).isEqualTo(5L);
        assertThat(result.flightNumber()).isEqualTo("AT101");
        assertThat(result.origin()).isEqualTo("RABAT");
        assertThat(result.destination()).isEqualTo("MADRID");
        assertThat(result.status()).isEqualTo(FlightStatus.DELAYED);
    }

    @Test
    void updateMissingFlight() {
        when(flightRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> flightService.update(99L, new UpdateFlightCommand(
                "AT100",
                "Casablanca",
                "Paris",
                LocalDateTime.of(2026, 4, 15, 8, 30),
                LocalDateTime.of(2026, 4, 15, 11, 15),
                new BigDecimal("199.99"),
                150,
                FlightStatus.SCHEDULED
        )))
                .isInstanceOf(FlightNotFoundException.class)
                .hasMessage("Flight with id 99 was not found");
    }

    @Test
    void deleteMissingFlight() {
        when(flightRepository.findById(42L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> flightService.delete(42L))
                .isInstanceOf(FlightNotFoundException.class)
                .hasMessage("Flight with id 42 was not found");
    }

    @Test
    void deleteBlockedWhenFlightHasActiveBookings() {
        Flight existingFlight = new Flight(
                "AT100",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 15, 8, 30),
                LocalDateTime.of(2026, 4, 15, 11, 15),
                new BigDecimal("199.99"),
                150,
                FlightStatus.SCHEDULED
        );
        ReflectionTestUtils.setField(existingFlight, "id", 42L);

        when(flightRepository.findById(42L)).thenReturn(Optional.of(existingFlight));
        when(flightDeletionGuard.hasActiveBookings(42L)).thenReturn(true);

        assertThatThrownBy(() -> flightService.delete(42L))
                .isInstanceOf(FlightDeletionNotAllowedException.class)
                .hasMessage("Flight with id 42 has active bookings and cannot be deleted");

        verify(flightRepository, never()).delete(any());
    }

    @Test
    void searchBehavior() {
        Flight flight = new Flight(
                "AT300",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 15, 7, 0),
                LocalDateTime.of(2026, 4, 15, 10, 0),
                new BigDecimal("180.00"),
                90,
                FlightStatus.SCHEDULED
        );
        ReflectionTestUtils.setField(flight, "id", 7L);

        when(flightRepository.search("CASABLANCA", "PARIS", LocalDate.of(2026, 4, 15)))
                .thenReturn(List.of(flight));

        List<FlightView> result = flightService.search(new FlightSearchCriteria(" casablanca ", " paris ", LocalDate.of(2026, 4, 15)));

        assertThat(result).hasSize(1);
        assertThat(result.getFirst().id()).isEqualTo(7L);
        verify(flightRepository).search("CASABLANCA", "PARIS", LocalDate.of(2026, 4, 15));
    }
}
