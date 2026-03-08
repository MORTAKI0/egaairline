package com.egairline.auth.web.dto;

public record LoginResponse(String token, UserResponse user) {
}
