package com.egairline.auth.domain;

import java.util.Optional;

public interface TokenProvider {
    String generateToken(User user);

    Optional<String> extractEmail(String token);

    boolean isTokenValid(String token, String expectedEmail);
}
