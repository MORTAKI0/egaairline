package com.egairline.booking.application;

import com.egairline.auth.domain.AuthenticatedUserProvider;
import com.egairline.auth.domain.Role;
import com.egairline.auth.domain.User;
import com.egairline.auth.domain.UserRepository;
import com.egairline.booking.application.command.CancelBookingCommand;
import com.egairline.booking.application.command.CreateBookingCommand;
import com.egairline.booking.application.command.UpdateBookingStatusCommand;
import com.egairline.booking.application.exception.BookingAccessDeniedException;
import com.egairline.booking.application.exception.BookingConflictException;
import com.egairline.booking.application.exception.BookingNotFoundException;
import com.egairline.booking.application.exception.InvalidBookingDataException;
import com.egairline.booking.application.model.BookingView;
import com.egairline.booking.application.query.GetBookingQuery;
import com.egairline.booking.application.query.ListAllBookingsQuery;
import com.egairline.booking.application.query.ListUserBookingsQuery;
import com.egairline.booking.domain.Booking;
import com.egairline.booking.domain.BookingRepository;
import com.egairline.booking.domain.BookingStatus;
import com.egairline.flight.application.exception.FlightNotFoundException;
import com.egairline.flight.domain.Flight;
import com.egairline.flight.domain.FlightRepository;
import com.egairline.flight.domain.FlightStatus;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final FlightRepository flightRepository;
    private final UserRepository userRepository;
    private final AuthenticatedUserProvider authenticatedUserProvider;

    public BookingService(
            BookingRepository bookingRepository,
            FlightRepository flightRepository,
            UserRepository userRepository,
            AuthenticatedUserProvider authenticatedUserProvider
    ) {
        this.bookingRepository = bookingRepository;
        this.flightRepository = flightRepository;
        this.userRepository = userRepository;
        this.authenticatedUserProvider = authenticatedUserProvider;
    }

    @Transactional
    public BookingView create(CreateBookingCommand command) {
        AuthenticatedUser authenticatedUser = getAuthenticatedUser();
        Long flightId = validateFlightId(command.flightId());
        String passengerFirstName = normalizePassengerName(command.passengerFirstName(), "Passenger first name");
        String passengerLastName = normalizePassengerName(command.passengerLastName(), "Passenger last name");

        Flight flight = flightRepository.findByIdForUpdate(flightId)
                .orElseThrow(() -> new FlightNotFoundException("Flight with id %d was not found".formatted(flightId)));

        validateFlightBookable(flight);
        flight.reserveSeat();

        Booking savedBooking = bookingRepository.save(new Booking(
                generateBookingReference(),
                flight.getId(),
                authenticatedUser.id(),
                passengerFirstName,
                passengerLastName,
                BookingStatus.CONFIRMED,
                LocalDateTime.now()
        ));
        flightRepository.save(flight);

        return toView(savedBooking);
    }

    @Transactional(readOnly = true)
    public BookingView getById(GetBookingQuery query) {
        AuthenticatedUser authenticatedUser = getAuthenticatedUser();
        Booking booking = getExistingBooking(validateBookingId(query.bookingId()));
        ensureCanAccessBooking(authenticatedUser, booking);
        return toView(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingView> listCurrentUserBookings(ListUserBookingsQuery query) {
        AuthenticatedUser authenticatedUser = getAuthenticatedUser();
        return bookingRepository.findAllByUserIdOrderByBookedAtDesc(authenticatedUser.id()).stream()
                .map(this::toView)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookingView> listAll(ListAllBookingsQuery query) {
        AuthenticatedUser authenticatedUser = getAuthenticatedUser();
        ensureAdmin(authenticatedUser);
        return bookingRepository.findAllOrderByBookedAtDesc().stream()
                .map(this::toView)
                .toList();
    }

    @Transactional
    public BookingView cancel(CancelBookingCommand command) {
        AuthenticatedUser authenticatedUser = getAuthenticatedUser();
        Booking booking = getExistingBooking(validateBookingId(command.bookingId()));
        ensureCanAccessBooking(authenticatedUser, booking);
        return cancelBooking(booking);
    }

    @Transactional
    public BookingView updateStatus(UpdateBookingStatusCommand command) {
        AuthenticatedUser authenticatedUser = getAuthenticatedUser();
        ensureAdmin(authenticatedUser);

        if (command.status() == null) {
            throw new InvalidBookingDataException("Booking status is required");
        }
        if (command.status() != BookingStatus.CANCELLED) {
            throw new InvalidBookingDataException("Only CANCELLED status is supported in phase one");
        }

        Booking booking = getExistingBooking(validateBookingId(command.bookingId()));
        return cancelBooking(booking);
    }

    private BookingView cancelBooking(Booking booking) {
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BookingConflictException("Booking is already cancelled");
        }

        Flight flight = flightRepository.findByIdForUpdate(booking.getFlightId())
                .orElseThrow(() -> new BookingConflictException(
                        "Flight with id %d no longer exists for booking %d".formatted(booking.getFlightId(), booking.getId())));

        booking.cancel(LocalDateTime.now());
        flight.releaseSeat();

        Booking savedBooking = bookingRepository.save(booking);
        flightRepository.save(flight);
        return toView(savedBooking);
    }

    private Booking getExistingBooking(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking with id %d was not found".formatted(bookingId)));
    }

    private void validateFlightBookable(Flight flight) {
        if (flight.getStatus() != FlightStatus.SCHEDULED) {
            throw new BookingConflictException("Flight is not open for booking");
        }
        if (!flight.getDepartureTime().isAfter(LocalDateTime.now())) {
            throw new BookingConflictException("Flight has already departed");
        }
        if (flight.getAvailableSeats() <= 0) {
            throw new BookingConflictException("No seats remain for this flight");
        }
    }

    private Long validateFlightId(Long flightId) {
        if (flightId == null || flightId <= 0) {
            throw new InvalidBookingDataException("Flight id is required");
        }
        return flightId;
    }

    private Long validateBookingId(Long bookingId) {
        if (bookingId == null || bookingId <= 0) {
            throw new InvalidBookingDataException("Booking id is required");
        }
        return bookingId;
    }

    private String normalizePassengerName(String value, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw new InvalidBookingDataException(fieldName + " is required");
        }

        String normalizedValue = value.trim();
        if (normalizedValue.length() > 100) {
            throw new InvalidBookingDataException(fieldName + " must be at most 100 characters");
        }
        return normalizedValue;
    }

    private void ensureCanAccessBooking(AuthenticatedUser authenticatedUser, Booking booking) {
        if (authenticatedUser.role() == Role.ADMIN) {
            return;
        }
        if (!authenticatedUser.id().equals(booking.getUserId())) {
            throw new BookingAccessDeniedException("You do not have access to this booking");
        }
    }

    private void ensureAdmin(AuthenticatedUser authenticatedUser) {
        if (authenticatedUser.role() != Role.ADMIN) {
            throw new BookingAccessDeniedException("Admin access is required");
        }
    }

    private AuthenticatedUser getAuthenticatedUser() {
        String email = authenticatedUserProvider.getAuthenticatedEmail()
                .orElseThrow(() -> new BookingAccessDeniedException("User is not authenticated"));

        User user = userRepository.findByEmail(email.toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new BookingAccessDeniedException("Authenticated user was not found"));

        return new AuthenticatedUser(user.getId(), user.getRole());
    }

    private String generateBookingReference() {
        String bookingReference;
        do {
            bookingReference = "BKG-" + UUID.randomUUID().toString()
                    .replace("-", "")
                    .substring(0, 10)
                    .toUpperCase(Locale.ROOT);
        } while (bookingRepository.existsByBookingReference(bookingReference));
        return bookingReference;
    }

    private BookingView toView(Booking booking) {
        return new BookingView(
                booking.getId(),
                booking.getBookingReference(),
                booking.getFlightId(),
                booking.getUserId(),
                booking.getPassengerFirstName(),
                booking.getPassengerLastName(),
                booking.getStatus(),
                booking.getBookedAt(),
                booking.getCancelledAt()
        );
    }

    private record AuthenticatedUser(Long id, Role role) {
    }
}
