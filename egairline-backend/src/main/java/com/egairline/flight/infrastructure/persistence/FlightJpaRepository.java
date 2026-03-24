package com.egairline.flight.infrastructure.persistence;

import com.egairline.flight.domain.Flight;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface FlightJpaRepository extends JpaRepository<Flight, Long>, FlightJpaRepositoryCustom {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select f from Flight f where f.id = :id")
    Optional<Flight> findByIdForUpdate(Long id);
}
