package com.egairline.booking.web;

import com.egairline.booking.application.BookingService;
import com.egairline.booking.application.command.CancelBookingCommand;
import com.egairline.booking.application.command.CreateBookingCommand;
import com.egairline.booking.application.command.UpdateBookingStatusCommand;
import com.egairline.booking.application.model.BookingView;
import com.egairline.booking.application.query.GetBookingQuery;
import com.egairline.booking.application.query.ListAllBookingsQuery;
import com.egairline.booking.application.query.ListUserBookingsQuery;
import com.egairline.booking.web.dto.BookingResponse;
import com.egairline.booking.web.dto.CreateBookingRequest;
import com.egairline.booking.web.dto.UpdateBookingStatusRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> create(@Valid @RequestBody CreateBookingRequest request) {
        BookingView createdBooking = bookingService.create(new CreateBookingCommand(
                request.flightId(),
                request.passengerFirstName(),
                request.passengerLastName()
        ));
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(createdBooking));
    }

    @GetMapping("/me")
    public ResponseEntity<List<BookingResponse>> listCurrentUserBookings() {
        return ResponseEntity.ok(bookingService.listCurrentUserBookings(new ListUserBookingsQuery()).stream()
                .map(this::toResponse)
                .toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(toResponse(bookingService.getById(new GetBookingQuery(id))));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(toResponse(bookingService.cancel(new CancelBookingCommand(id))));
    }

    @GetMapping
    public ResponseEntity<List<BookingResponse>> listAll() {
        return ResponseEntity.ok(bookingService.listAll(new ListAllBookingsQuery()).stream()
                .map(this::toResponse)
                .toList());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<BookingResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateBookingStatusRequest request
    ) {
        return ResponseEntity.ok(toResponse(bookingService.updateStatus(
                new UpdateBookingStatusCommand(id, request.status())
        )));
    }

    private BookingResponse toResponse(BookingView booking) {
        return new BookingResponse(
                booking.id(),
                booking.bookingReference(),
                booking.flightId(),
                booking.userId(),
                booking.passengerFirstName(),
                booking.passengerLastName(),
                booking.status(),
                booking.bookedAt(),
                booking.cancelledAt()
        );
    }
}
