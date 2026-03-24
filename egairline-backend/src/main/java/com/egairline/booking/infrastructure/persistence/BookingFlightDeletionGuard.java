package com.egairline.booking.infrastructure.persistence;

import com.egairline.booking.domain.BookingRepository;
import com.egairline.flight.domain.FlightDeletionGuard;
import org.springframework.stereotype.Component;

@Component
public class BookingFlightDeletionGuard implements FlightDeletionGuard {

    private final BookingRepository bookingRepository;

    public BookingFlightDeletionGuard(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @Override
    public boolean hasActiveBookings(Long flightId) {
        return bookingRepository.existsConfirmedByFlightId(flightId);
    }
}
