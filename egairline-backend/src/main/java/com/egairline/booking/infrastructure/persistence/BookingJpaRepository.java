package com.egairline.booking.infrastructure.persistence;

import com.egairline.booking.domain.Booking;
import com.egairline.booking.domain.BookingStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingJpaRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByBookingReference(String bookingReference);

    List<Booking> findAllByUserIdOrderByBookedAtDesc(Long userId);

    List<Booking> findAllByOrderByBookedAtDesc();

    boolean existsByBookingReference(String bookingReference);

    boolean existsByFlightIdAndStatus(Long flightId, BookingStatus status);
}
