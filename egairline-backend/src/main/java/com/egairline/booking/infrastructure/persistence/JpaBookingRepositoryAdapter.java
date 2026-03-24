package com.egairline.booking.infrastructure.persistence;

import com.egairline.booking.domain.Booking;
import com.egairline.booking.domain.BookingRepository;
import com.egairline.booking.domain.BookingStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
public class JpaBookingRepositoryAdapter implements BookingRepository {

    private final BookingJpaRepository bookingJpaRepository;

    public JpaBookingRepositoryAdapter(BookingJpaRepository bookingJpaRepository) {
        this.bookingJpaRepository = bookingJpaRepository;
    }

    @Override
    public Booking save(Booking booking) {
        return bookingJpaRepository.save(booking);
    }

    @Override
    public Optional<Booking> findById(Long id) {
        return bookingJpaRepository.findById(id);
    }

    @Override
    public Optional<Booking> findByBookingReference(String bookingReference) {
        return bookingJpaRepository.findByBookingReference(bookingReference);
    }

    @Override
    public List<Booking> findAllByUserIdOrderByBookedAtDesc(Long userId) {
        return bookingJpaRepository.findAllByUserIdOrderByBookedAtDesc(userId);
    }

    @Override
    public List<Booking> findAllOrderByBookedAtDesc() {
        return bookingJpaRepository.findAllByOrderByBookedAtDesc();
    }

    @Override
    public boolean existsByBookingReference(String bookingReference) {
        return bookingJpaRepository.existsByBookingReference(bookingReference);
    }

    @Override
    public boolean existsConfirmedByFlightId(Long flightId) {
        return bookingJpaRepository.existsByFlightIdAndStatus(flightId, BookingStatus.CONFIRMED);
    }
}
