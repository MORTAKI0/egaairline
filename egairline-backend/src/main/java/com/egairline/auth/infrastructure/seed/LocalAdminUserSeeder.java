package com.egairline.auth.infrastructure.seed;

import com.egairline.auth.domain.PasswordHasher;
import com.egairline.auth.domain.Role;
import com.egairline.auth.domain.User;
import com.egairline.auth.domain.UserRepository;
import java.util.Locale;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class LocalAdminUserSeeder implements ApplicationRunner {

    private static final String DEFAULT_ADMIN_EMAIL = "admin@egairline.com";
    private static final String DEFAULT_ADMIN_PASSWORD = "Admin123!";

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;

    public LocalAdminUserSeeder(UserRepository userRepository, PasswordHasher passwordHasher) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String normalizedEmail = DEFAULT_ADMIN_EMAIL.toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(normalizedEmail)) {
            return;
        }

        userRepository.save(new User(normalizedEmail, passwordHasher.hash(DEFAULT_ADMIN_PASSWORD), Role.ADMIN));
    }
}
