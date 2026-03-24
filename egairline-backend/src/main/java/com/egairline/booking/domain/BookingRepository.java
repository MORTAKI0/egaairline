package com.egairline.booking.domain;

import java.util.List;
import java.util.Optional;

public interface BookingRepository {
    Booking save(Booking booking);

    Optional<Booking> findById(Long id);

    Optional<Booking> findByBookingReference(String bookingReference);

    List<Booking> findAllByUserIdOrderByBookedAtDesc(Long userId);

    List<Booking> findAllOrderByBookedAtDesc();

    boolean existsByBookingReference(String bookingReference);

    boolean existsConfirmedByFlightId(Long flightId);
}
