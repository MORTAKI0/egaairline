package com.egairline.flight.infrastructure.persistence;

import com.egairline.flight.domain.Flight;
import com.egairline.flight.domain.FlightRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
public class JpaFlightRepositoryAdapter implements FlightRepository {

    private final FlightJpaRepository flightJpaRepository;

    public JpaFlightRepositoryAdapter(FlightJpaRepository flightJpaRepository) {
        this.flightJpaRepository = flightJpaRepository;
    }

    @Override
    public Flight save(Flight flight) {
        return flightJpaRepository.save(flight);
    }

    @Override
    public Optional<Flight> findById(Long id) {
        return flightJpaRepository.findById(id);
    }

    @Override
    public Optional<Flight> findByIdForUpdate(Long id) {
        return flightJpaRepository.findByIdForUpdate(id);
    }

    @Override
    public List<Flight> findAll() {
        return flightJpaRepository.findAllByOrderByDepartureTimeAsc();
    }

    @Override
    public void delete(Flight flight) {
        flightJpaRepository.delete(flight);
    }

    @Override
    public List<Flight> search(String origin, String destination, LocalDate date) {
        LocalDateTime departureStart = date == null ? null : date.atStartOfDay();
        LocalDateTime departureEnd = date == null ? null : date.plusDays(1).atStartOfDay();
        return flightJpaRepository.search(origin, destination, departureStart, departureEnd);
    }
}
