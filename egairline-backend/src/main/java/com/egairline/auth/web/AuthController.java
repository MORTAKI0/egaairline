package com.egairline.auth.web;

import com.egairline.auth.application.AuthService;
import com.egairline.auth.application.command.LoginUserCommand;
import com.egairline.auth.application.command.RegisterUserCommand;
import com.egairline.auth.application.model.AuthenticatedUserView;
import com.egairline.auth.application.model.LoginResult;
import com.egairline.auth.web.dto.LoginRequest;
import com.egairline.auth.web.dto.LoginResponse;
import com.egairline.auth.web.dto.RegisterRequest;
import com.egairline.auth.web.dto.RegisterResponse;
import com.egairline.auth.web.dto.UserResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthenticatedUserView user = authService.registerClient(new RegisterUserCommand(request.email(), request.password()));
        return ResponseEntity.status(HttpStatus.CREATED).body(new RegisterResponse(toResponse(user)));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        LoginResult result = authService.login(new LoginUserCommand(request.email(), request.password()));
        return ResponseEntity.ok(new LoginResponse(result.token(), toResponse(result.user())));
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me() {
        AuthenticatedUserView user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(toResponse(user));
    }

    private UserResponse toResponse(AuthenticatedUserView user) {
        return new UserResponse(user.id(), user.email(), user.role());
    }
}
