package com.egairline.auth.domain;

import java.util.Optional;

public interface AuthenticatedUserProvider {
    Optional<String> getAuthenticatedEmail();
}
