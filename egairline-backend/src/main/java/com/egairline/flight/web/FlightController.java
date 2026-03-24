package com.egairline.flight.web;

import com.egairline.flight.application.FlightService;
import com.egairline.flight.application.command.CreateFlightCommand;
import com.egairline.flight.application.command.UpdateFlightCommand;
import com.egairline.flight.application.model.FlightSearchCriteria;
import com.egairline.flight.application.model.FlightView;
import com.egairline.flight.web.dto.CreateFlightRequest;
import com.egairline.flight.web.dto.FlightResponse;
import com.egairline.flight.web.dto.UpdateFlightRequest;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/flights")
public class FlightController {

    private final FlightService flightService;

    public FlightController(FlightService flightService) {
        this.flightService = flightService;
    }

    @GetMapping
    public ResponseEntity<List<FlightResponse>> list() {
        return ResponseEntity.ok(flightService.list().stream()
                .map(this::toResponse)
                .toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FlightResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(toResponse(flightService.getById(id)));
    }

    @GetMapping("/search")
    public ResponseEntity<List<FlightResponse>> search(
            @RequestParam(required = false) String origin,
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        List<FlightResponse> results = flightService.search(new FlightSearchCriteria(origin, destination, date)).stream()
                .map(this::toResponse)
                .toList();
        return ResponseEntity.ok(results);
    }

    @PostMapping
    public ResponseEntity<FlightResponse> create(@Valid @RequestBody CreateFlightRequest request) {
        FlightView createdFlight = flightService.create(new CreateFlightCommand(
                request.flightNumber(),
                request.origin(),
                request.destination(),
                request.departureTime(),
                request.arrivalTime(),
                request.price(),
                request.availableSeats(),
                request.status()
        ));
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(createdFlight));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FlightResponse> update(@PathVariable Long id, @Valid @RequestBody UpdateFlightRequest request) {
        FlightView updatedFlight = flightService.update(id, new UpdateFlightCommand(
                request.flightNumber(),
                request.origin(),
                request.destination(),
                request.departureTime(),
                request.arrivalTime(),
                request.price(),
                request.availableSeats(),
                request.status()
        ));
        return ResponseEntity.ok(toResponse(updatedFlight));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        flightService.delete(id);
        return ResponseEntity.noContent().build();
    }

    private FlightResponse toResponse(FlightView flight) {
        return new FlightResponse(
                flight.id(),
                flight.flightNumber(),
                flight.origin(),
                flight.destination(),
                flight.departureTime(),
                flight.arrivalTime(),
                flight.price(),
                flight.availableSeats(),
                flight.status()
        );
    }
}
