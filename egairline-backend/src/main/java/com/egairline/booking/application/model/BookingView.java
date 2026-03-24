package com.egairline.booking.application.model;

import com.egairline.booking.domain.BookingStatus;
import java.time.LocalDateTime;

public record BookingView(
        Long id,
        String bookingReference,
        Long flightId,
        Long userId,
        String passengerFirstName,
        String passengerLastName,
        BookingStatus status,
        LocalDateTime bookedAt,
        LocalDateTime cancelledAt
) {
}
