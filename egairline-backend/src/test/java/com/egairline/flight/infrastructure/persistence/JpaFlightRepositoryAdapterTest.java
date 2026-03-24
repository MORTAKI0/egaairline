package com.egairline.flight.infrastructure.persistence;

import static org.assertj.core.api.Assertions.assertThat;

import com.egairline.flight.domain.Flight;
import com.egairline.flight.domain.FlightStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;

@DataJpaTest
@Import(JpaFlightRepositoryAdapter.class)
class JpaFlightRepositoryAdapterTest {

    @Autowired
    private JpaFlightRepositoryAdapter flightRepository;

    @Test
    void saveAndFindById() {
        Flight savedFlight = flightRepository.save(new Flight(
                "AT100",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 15, 8, 30),
                LocalDateTime.of(2026, 4, 15, 11, 15),
                new BigDecimal("199.99"),
                150,
                FlightStatus.SCHEDULED
        ));

        assertThat(savedFlight.getId()).isNotNull();
        assertThat(flightRepository.findById(savedFlight.getId())).isPresent();
    }

    @Test
    void listReturnsFlightsOrderedByDepartureTime() {
        flightRepository.save(new Flight(
                "AT200",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 16, 12, 0),
                LocalDateTime.of(2026, 4, 16, 15, 0),
                new BigDecimal("220.00"),
                120,
                FlightStatus.SCHEDULED
        ));
        flightRepository.save(new Flight(
                "AT100",
                "CASABLANCA",
                "MADRID",
                LocalDateTime.of(2026, 4, 15, 7, 30),
                LocalDateTime.of(2026, 4, 15, 9, 30),
                new BigDecimal("150.00"),
                90,
                FlightStatus.SCHEDULED
        ));

        List<Flight> flights = flightRepository.findAll();

        assertThat(flights).hasSize(2);
        assertThat(flights.getFirst().getFlightNumber()).isEqualTo("AT100");
        assertThat(flights.get(1).getFlightNumber()).isEqualTo("AT200");
    }

    @Test
    void searchFiltersByOriginDestinationAndDate() {
        flightRepository.save(new Flight(
                "AT300",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 15, 6, 0),
                LocalDateTime.of(2026, 4, 15, 9, 0),
                new BigDecimal("180.00"),
                100,
                FlightStatus.SCHEDULED
        ));
        flightRepository.save(new Flight(
                "AT301",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 16, 6, 0),
                LocalDateTime.of(2026, 4, 16, 9, 0),
                new BigDecimal("185.00"),
                100,
                FlightStatus.SCHEDULED
        ));
        flightRepository.save(new Flight(
                "AT302",
                "RABAT",
                "PARIS",
                LocalDateTime.of(2026, 4, 15, 6, 0),
                LocalDateTime.of(2026, 4, 15, 9, 0),
                new BigDecimal("190.00"),
                100,
                FlightStatus.SCHEDULED
        ));

        List<Flight> result = flightRepository.search("CASABLANCA", "PARIS", LocalDate.of(2026, 4, 15));

        assertThat(result).hasSize(1);
        assertThat(result.getFirst().getFlightNumber()).isEqualTo("AT300");
    }

    @Test
    void searchSupportsOptionalDateWithoutNullableDatetimeQueryFragments() {
        flightRepository.save(new Flight(
                "AT400",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 15, 6, 0),
                LocalDateTime.of(2026, 4, 15, 9, 0),
                new BigDecimal("180.00"),
                100,
                FlightStatus.SCHEDULED
        ));
        flightRepository.save(new Flight(
                "AT401",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.of(2026, 4, 16, 6, 0),
                LocalDateTime.of(2026, 4, 16, 9, 0),
                new BigDecimal("185.00"),
                100,
                FlightStatus.SCHEDULED
        ));
        flightRepository.save(new Flight(
                "AT402",
                "RABAT",
                "PARIS",
                LocalDateTime.of(2026, 4, 15, 6, 0),
                LocalDateTime.of(2026, 4, 15, 9, 0),
                new BigDecimal("190.00"),
                100,
                FlightStatus.SCHEDULED
        ));

        List<Flight> originAndDestinationOnly = flightRepository.search("CASABLANCA", "PARIS", null);
        List<Flight> dateOnly = flightRepository.search(null, null, LocalDate.of(2026, 4, 15));

        assertThat(originAndDestinationOnly).extracting(Flight::getFlightNumber)
                .containsExactly("AT400", "AT401");
        assertThat(dateOnly).extracting(Flight::getFlightNumber)
                .containsExactly("AT400", "AT402");
    }
}
