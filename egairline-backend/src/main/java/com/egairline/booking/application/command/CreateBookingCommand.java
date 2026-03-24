package com.egairline.booking.application.command;

public record CreateBookingCommand(
        Long flightId,
        String passengerFirstName,
        String passengerLastName
) {
}
