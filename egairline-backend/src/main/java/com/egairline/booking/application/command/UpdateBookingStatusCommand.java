package com.egairline.booking.application.command;

import com.egairline.booking.domain.BookingStatus;

public record UpdateBookingStatusCommand(
        Long bookingId,
        BookingStatus status
) {
}
