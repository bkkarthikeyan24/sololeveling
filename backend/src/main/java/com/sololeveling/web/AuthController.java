package com.sololeveling.web;

import com.sololeveling.service.AuthService;
import com.sololeveling.web.dto.Requests.LoginRequest;
import com.sololeveling.web.dto.Requests.RegisterRequest;
import com.sololeveling.web.dto.Responses.AuthResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/register")
    AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return auth.register(request);
    }

    @PostMapping("/login")
    AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return auth.login(request);
    }
}
