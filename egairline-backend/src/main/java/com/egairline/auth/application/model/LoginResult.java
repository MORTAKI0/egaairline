package com.egairline.auth.application.model;

public record LoginResult(String token, AuthenticatedUserView user) {
}
