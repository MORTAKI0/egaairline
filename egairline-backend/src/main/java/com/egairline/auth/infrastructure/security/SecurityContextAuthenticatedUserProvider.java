package com.egairline.auth.infrastructure.security;

import com.egairline.auth.domain.AuthenticatedUserProvider;
import java.util.Optional;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class SecurityContextAuthenticatedUserProvider implements AuthenticatedUserProvider {

    @Override
    public Optional<String> getAuthenticatedEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return Optional.empty();
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof org.springframework.security.core.userdetails.User userDetails) {
            return Optional.of(userDetails.getUsername());
        }

        if (principal instanceof String principalString && !"anonymousUser".equals(principalString)) {
            return Optional.of(principalString);
        }

        return Optional.empty();
    }
}
