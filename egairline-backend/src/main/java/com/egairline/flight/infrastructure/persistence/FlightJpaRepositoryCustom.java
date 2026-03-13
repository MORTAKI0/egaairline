package com.egairline.flight.infrastructure.persistence;

import com.egairline.flight.domain.Flight;
import java.time.LocalDateTime;
import java.util.List;

public interface FlightJpaRepositoryCustom {
    List<Flight> findAllByOrderByDepartureTimeAsc();

    List<Flight> search(
            String origin,
            String destination,
            LocalDateTime departureStart,
            LocalDateTime departureEnd
    );
}
