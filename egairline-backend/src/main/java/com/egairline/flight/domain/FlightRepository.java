package com.egairline.flight.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface FlightRepository {
    Flight save(Flight flight);

    Optional<Flight> findById(Long id);

    Optional<Flight> findByIdForUpdate(Long id);

    List<Flight> findAll();

    void delete(Flight flight);

    List<Flight> search(String origin, String destination, LocalDate date);
}
