package com.egairline.booking.infrastructure.persistence;

import static org.assertj.core.api.Assertions.assertThat;

import com.egairline.booking.domain.Booking;
import com.egairline.booking.domain.BookingStatus;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;

@DataJpaTest
@Import(JpaBookingRepositoryAdapter.class)
class JpaBookingRepositoryAdapterTest {

    @Autowired
    private JpaBookingRepositoryAdapter bookingRepository;

    @Test
    void saveAndFindById() {
        Booking savedBooking = bookingRepository.save(new Booking(
                "BKG-ABC1234567",
                5L,
                7L,
                "Amine",
                "El Idrissi",
                BookingStatus.CONFIRMED,
                LocalDateTime.of(2026, 4, 10, 12, 0)
        ));

        assertThat(savedBooking.getId()).isNotNull();
        assertThat(bookingRepository.findById(savedBooking.getId())).isPresent();
    }

    @Test
    void listByUserReturnsNewestFirst() {
        bookingRepository.save(new Booking(
                "BKG-OLD123456",
                5L,
                7L,
                "Amine",
                "El Idrissi",
                BookingStatus.CONFIRMED,
                LocalDateTime.of(2026, 4, 10, 12, 0)
        ));
        bookingRepository.save(new Booking(
                "BKG-NEW123456",
                6L,
                7L,
                "Sara",
                "Bennani",
                BookingStatus.CONFIRMED,
                LocalDateTime.of(2026, 4, 11, 12, 0)
        ));

        List<Booking> result = bookingRepository.findAllByUserIdOrderByBookedAtDesc(7L);

        assertThat(result).hasSize(2);
        assertThat(result.getFirst().getBookingReference()).isEqualTo("BKG-NEW123456");
    }

    @Test
    void existsConfirmedByFlightIdOnlyCountsConfirmedBookings() {
        bookingRepository.save(new Booking(
                "BKG-CONFIRMED",
                5L,
                7L,
                "Amine",
                "El Idrissi",
                BookingStatus.CONFIRMED,
                LocalDateTime.of(2026, 4, 10, 12, 0)
        ));
        Booking cancelledBooking = bookingRepository.save(new Booking(
                "BKG-CANCELLED",
                6L,
                7L,
                "Sara",
                "Bennani",
                BookingStatus.CONFIRMED,
                LocalDateTime.of(2026, 4, 11, 12, 0)
        ));
        cancelledBooking.cancel(LocalDateTime.of(2026, 4, 11, 13, 0));
        bookingRepository.save(cancelledBooking);

        assertThat(bookingRepository.existsConfirmedByFlightId(5L)).isTrue();
        assertThat(bookingRepository.existsConfirmedByFlightId(6L)).isFalse();
    }
}
