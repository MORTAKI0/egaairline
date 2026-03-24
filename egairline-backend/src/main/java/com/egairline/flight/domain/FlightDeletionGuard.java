package com.egairline.flight.domain;

public interface FlightDeletionGuard {
    boolean hasActiveBookings(Long flightId);
}
