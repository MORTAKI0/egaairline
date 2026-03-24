package com.egairline.flight.application.exception;

public class FlightDeletionNotAllowedException extends RuntimeException {
    public FlightDeletionNotAllowedException(String message) {
        super(message);
    }
}
