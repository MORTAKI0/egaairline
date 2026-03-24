package com.egairline.booking.web.dto;

import com.egairline.booking.domain.BookingStatus;
import java.time.LocalDateTime;

public record BookingResponse(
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
