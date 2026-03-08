package com.egairline.auth.application;

import com.egairline.auth.application.command.LoginUserCommand;
import com.egairline.auth.application.command.RegisterUserCommand;
import com.egairline.auth.application.exception.EmailAlreadyInUseException;
import com.egairline.auth.application.exception.InvalidCredentialsException;
import com.egairline.auth.application.exception.UnauthenticatedException;
import com.egairline.auth.application.model.AuthenticatedUserView;
import com.egairline.auth.application.model.LoginResult;
import com.egairline.auth.domain.AuthenticatedUserProvider;
import com.egairline.auth.domain.PasswordHasher;
import com.egairline.auth.domain.Role;
import com.egairline.auth.domain.TokenProvider;
import com.egairline.auth.domain.User;
import com.egairline.auth.domain.UserRepository;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final TokenProvider tokenProvider;
    private final AuthenticatedUserProvider authenticatedUserProvider;

    public AuthService(
            UserRepository userRepository,
            PasswordHasher passwordHasher,
            TokenProvider tokenProvider,
            AuthenticatedUserProvider authenticatedUserProvider
    ) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
        this.tokenProvider = tokenProvider;
        this.authenticatedUserProvider = authenticatedUserProvider;
    }

    @Transactional
    public AuthenticatedUserView registerClient(RegisterUserCommand command) {
        String normalizedEmail = normalizeEmail(command.email());
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new EmailAlreadyInUseException("Email is already in use");
        }

        String hashedPassword = passwordHasher.hash(command.password());
        User createdUser = userRepository.save(new User(normalizedEmail, hashedPassword, Role.CLIENT));
        return toView(createdUser);
    }

    @Transactional(readOnly = true)
    public LoginResult login(LoginUserCommand command) {
        String normalizedEmail = normalizeEmail(command.email());
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid credentials"));

        if (!passwordHasher.matches(command.password(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid credentials");
        }

        String token = tokenProvider.generateToken(user);
        return new LoginResult(token, toView(user));
    }

    @Transactional(readOnly = true)
    public AuthenticatedUserView getCurrentAuthenticatedUser() {
        String email = authenticatedUserProvider.getAuthenticatedEmail()
                .orElseThrow(() -> new UnauthenticatedException("User is not authenticated"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthenticatedException("Authenticated user not found"));

        return toView(user);
    }

    private AuthenticatedUserView toView(User user) {
        return new AuthenticatedUserView(user.getId(), user.getEmail(), user.getRole());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
