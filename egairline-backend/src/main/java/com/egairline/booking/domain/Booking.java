package com.egairline.booking.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "bookings",
        indexes = {
                @Index(name = "idx_bookings_user_booked_at", columnList = "user_id, booked_at"),
                @Index(name = "idx_bookings_flight_id", columnList = "flight_id"),
                @Index(name = "idx_bookings_status", columnList = "status")
        }
)
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_reference", nullable = false, unique = true, length = 32)
    private String bookingReference;

    @Column(name = "flight_id", nullable = false)
    private Long flightId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "passenger_first_name", nullable = false, length = 100)
    private String passengerFirstName;

    @Column(name = "passenger_last_name", nullable = false, length = 100)
    private String passengerLastName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BookingStatus status;

    @Column(name = "booked_at", nullable = false)
    private LocalDateTime bookedAt;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    protected Booking() {
    }

    public Booking(
            String bookingReference,
            Long flightId,
            Long userId,
            String passengerFirstName,
            String passengerLastName,
            BookingStatus status,
            LocalDateTime bookedAt
    ) {
        this.bookingReference = bookingReference;
        this.flightId = flightId;
        this.userId = userId;
        this.passengerFirstName = passengerFirstName;
        this.passengerLastName = passengerLastName;
        this.status = status;
        this.bookedAt = bookedAt;
    }

    public void cancel(LocalDateTime cancelledAt) {
        this.status = BookingStatus.CANCELLED;
        this.cancelledAt = cancelledAt;
    }

    public Long getId() {
        return id;
    }

    public String getBookingReference() {
        return bookingReference;
    }

    public Long getFlightId() {
        return flightId;
    }

    public Long getUserId() {
        return userId;
    }

    public String getPassengerFirstName() {
        return passengerFirstName;
    }

    public String getPassengerLastName() {
        return passengerLastName;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public LocalDateTime getBookedAt() {
        return bookedAt;
    }

    public LocalDateTime getCancelledAt() {
        return cancelledAt;
    }
}
