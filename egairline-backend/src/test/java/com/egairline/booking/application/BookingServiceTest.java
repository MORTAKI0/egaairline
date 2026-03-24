package com.egairline.booking.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.egairline.auth.domain.AuthenticatedUserProvider;
import com.egairline.auth.domain.Role;
import com.egairline.auth.domain.User;
import com.egairline.auth.domain.UserRepository;
import com.egairline.booking.application.command.CancelBookingCommand;
import com.egairline.booking.application.command.CreateBookingCommand;
import com.egairline.booking.application.command.UpdateBookingStatusCommand;
import com.egairline.booking.application.exception.BookingAccessDeniedException;
import com.egairline.booking.application.exception.BookingConflictException;
import com.egairline.booking.application.model.BookingView;
import com.egairline.booking.application.query.GetBookingQuery;
import com.egairline.booking.domain.Booking;
import com.egairline.booking.domain.BookingRepository;
import com.egairline.booking.domain.BookingStatus;
import com.egairline.flight.domain.Flight;
import com.egairline.flight.domain.FlightRepository;
import com.egairline.flight.domain.FlightStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private FlightRepository flightRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuthenticatedUserProvider authenticatedUserProvider;

    private BookingService bookingService;

    @BeforeEach
    void setUp() {
        bookingService = new BookingService(bookingRepository, flightRepository, userRepository, authenticatedUserProvider);
    }

    @Test
    void createSuccess() {
        Flight flight = scheduledFlight(10);
        when(authenticatedUserProvider.getAuthenticatedEmail()).thenReturn(Optional.of("client@example.com"));
        when(userRepository.findByEmail("client@example.com")).thenReturn(Optional.of(user(7L, "client@example.com", Role.CLIENT)));
        when(flightRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(flight));
        when(bookingRepository.existsByBookingReference(any())).thenReturn(false);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking booking = invocation.getArgument(0);
            ReflectionTestUtils.setField(booking, "id", 11L);
            return booking;
        });

        BookingView result = bookingService.create(new CreateBookingCommand(5L, " Amine ", " El Idrissi "));

        assertThat(result.id()).isEqualTo(11L);
        assertThat(result.flightId()).isEqualTo(5L);
        assertThat(result.userId()).isEqualTo(7L);
        assertThat(result.passengerFirstName()).isEqualTo("Amine");
        assertThat(result.passengerLastName()).isEqualTo("El Idrissi");
        assertThat(result.status()).isEqualTo(BookingStatus.CONFIRMED);
        assertThat(flight.getAvailableSeats()).isEqualTo(9);
        verify(flightRepository).save(flight);
    }

    @Test
    void createRejectsFlightsWithoutSeats() {
        Flight flight = scheduledFlight(0);
        when(authenticatedUserProvider.getAuthenticatedEmail()).thenReturn(Optional.of("client@example.com"));
        when(userRepository.findByEmail("client@example.com")).thenReturn(Optional.of(user(7L, "client@example.com", Role.CLIENT)));
        when(flightRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(flight));

        assertThatThrownBy(() -> bookingService.create(new CreateBookingCommand(5L, "Amine", "El Idrissi")))
                .isInstanceOf(BookingConflictException.class)
                .hasMessage("No seats remain for this flight");

        verify(bookingRepository, never()).save(any());
    }

    @Test
    void getByIdRejectsNonOwner() {
        Booking booking = confirmedBooking(20L, 5L, 9L);
        when(authenticatedUserProvider.getAuthenticatedEmail()).thenReturn(Optional.of("client@example.com"));
        when(userRepository.findByEmail("client@example.com")).thenReturn(Optional.of(user(7L, "client@example.com", Role.CLIENT)));
        when(bookingRepository.findById(20L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.getById(new GetBookingQuery(20L)))
                .isInstanceOf(BookingAccessDeniedException.class)
                .hasMessage("You do not have access to this booking");
    }

    @Test
    void cancelSuccess() {
        Flight flight = scheduledFlight(9);
        Booking booking = confirmedBooking(20L, 5L, 7L);
        when(authenticatedUserProvider.getAuthenticatedEmail()).thenReturn(Optional.of("client@example.com"));
        when(userRepository.findByEmail("client@example.com")).thenReturn(Optional.of(user(7L, "client@example.com", Role.CLIENT)));
        when(bookingRepository.findById(20L)).thenReturn(Optional.of(booking));
        when(flightRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(flight));
        when(bookingRepository.save(booking)).thenReturn(booking);

        BookingView result = bookingService.cancel(new CancelBookingCommand(20L));

        assertThat(result.status()).isEqualTo(BookingStatus.CANCELLED);
        assertThat(result.cancelledAt()).isNotNull();
        assertThat(flight.getAvailableSeats()).isEqualTo(10);
        verify(flightRepository).save(flight);
    }

    @Test
    void adminCanCancelThroughStatusUpdate() {
        Flight flight = scheduledFlight(3);
        Booking booking = confirmedBooking(20L, 5L, 7L);
        when(authenticatedUserProvider.getAuthenticatedEmail()).thenReturn(Optional.of("admin@example.com"));
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(user(1L, "admin@example.com", Role.ADMIN)));
        when(bookingRepository.findById(20L)).thenReturn(Optional.of(booking));
        when(flightRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(flight));
        when(bookingRepository.save(booking)).thenReturn(booking);

        BookingView result = bookingService.updateStatus(new UpdateBookingStatusCommand(20L, BookingStatus.CANCELLED));

        assertThat(result.status()).isEqualTo(BookingStatus.CANCELLED);
        assertThat(flight.getAvailableSeats()).isEqualTo(4);
    }

    private Flight scheduledFlight(int availableSeats) {
        Flight flight = new Flight(
                "AT100",
                "CASABLANCA",
                "PARIS",
                LocalDateTime.now().plusDays(2),
                LocalDateTime.now().plusDays(2).plusHours(3),
                new BigDecimal("199.99"),
                availableSeats,
                FlightStatus.SCHEDULED
        );
        ReflectionTestUtils.setField(flight, "id", 5L);
        return flight;
    }

    private Booking confirmedBooking(Long bookingId, Long flightId, Long userId) {
        Booking booking = new Booking(
                "BKG-ABC1234567",
                flightId,
                userId,
                "Amine",
                "El Idrissi",
                BookingStatus.CONFIRMED,
                LocalDateTime.now().minusHours(1)
        );
        ReflectionTestUtils.setField(booking, "id", bookingId);
        return booking;
    }

    private User user(Long id, String email, Role role) {
        User user = new User(email, "hashed-password", role);
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }
}
