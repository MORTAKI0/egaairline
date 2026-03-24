package com.egairline.flight.application.model;

import java.time.LocalDate;

public record FlightSearchCriteria(
        String origin,
        String destination,
        LocalDate date
) {
}
