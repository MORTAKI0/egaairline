package com.egairline.booking.web.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CreateBookingRequest(
        @NotNull @Positive Long flightId,
        @NotBlank @Size(max = 100) String passengerFirstName,
        @NotBlank @Size(max = 100) String passengerLastName
) {
}
