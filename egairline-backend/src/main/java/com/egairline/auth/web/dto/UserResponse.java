package com.egairline.auth.web.dto;

import com.egairline.auth.domain.Role;

public record UserResponse(Long id, String email, Role role) {
}
