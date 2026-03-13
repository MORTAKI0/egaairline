package com.egairline.flight.infrastructure.persistence;

import com.egairline.flight.domain.Flight;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlightJpaRepository extends JpaRepository<Flight, Long>, FlightJpaRepositoryCustom {
}
