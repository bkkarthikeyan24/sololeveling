package com.sololeveling.service;

import com.sololeveling.domain.Role;
import com.sololeveling.domain.User;
import com.sololeveling.repository.QuestRepository;
import com.sololeveling.repository.UserRepository;
import com.sololeveling.security.JwtService;
import com.sololeveling.web.dto.Requests.LoginRequest;
import com.sololeveling.web.dto.Requests.RegisterRequest;
import com.sololeveling.web.dto.Responses.AuthResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository users;
    private final QuestRepository quests;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwt;
    private final Mapper mapper;

    public AuthService(UserRepository users, QuestRepository quests, PasswordEncoder passwordEncoder, JwtService jwt, Mapper mapper) {
        this.users = users;
        this.quests = quests;
        this.passwordEncoder = passwordEncoder;
        this.jwt = jwt;
        this.mapper = mapper;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (users.existsByEmail(request.email())) throw new IllegalArgumentException("Email is already registered");
        if (users.existsByUsername(request.username())) throw new IllegalArgumentException("Username is already taken");
        User user = new User();
        user.setUsername(request.username());
        user.setEmail(request.email().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(users.count() == 0 ? Role.ADMIN : Role.USER);
        users.save(user);
        PredefinedQuests.createFor(user).forEach(quests::save);
        return token(user);
    }

    public AuthResponse login(LoginRequest request) {
        User user = users.findByEmail(request.email().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        return token(user);
    }

    private AuthResponse token(User user) {
        return new AuthResponse(jwt.createToken(user.getEmail(), user.getId(), user.getRole().name()), mapper.user(user));
    }
}
