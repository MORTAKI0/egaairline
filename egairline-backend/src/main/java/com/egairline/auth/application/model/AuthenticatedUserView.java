package com.egairline.auth.application.model;

import com.egairline.auth.domain.Role;

public record AuthenticatedUserView(Long id, String email, Role role) {
}
