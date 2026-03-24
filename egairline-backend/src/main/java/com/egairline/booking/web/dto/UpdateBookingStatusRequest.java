package com.egairline.booking.web.dto;

import com.egairline.booking.domain.BookingStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateBookingStatusRequest(@NotNull BookingStatus status) {
}
