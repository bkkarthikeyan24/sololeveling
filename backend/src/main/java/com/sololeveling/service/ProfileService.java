package com.sololeveling.service;

import com.sololeveling.domain.User;
import com.sololeveling.repository.UserRepository;
import com.sololeveling.web.dto.Requests.ProfileUpdateRequest;
import com.sololeveling.web.dto.Requests.SpendStatPointRequest;
import com.sololeveling.web.dto.Responses.UserResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {
    private final UserRepository users;
    private final Mapper mapper;

    public ProfileService(UserRepository users, Mapper mapper) {
        this.users = users;
        this.mapper = mapper;
    }

    @Transactional
    public UserResponse update(User user, ProfileUpdateRequest request) {
        if (request.username() != null && !request.username().isBlank()) user.setUsername(request.username());
        if (request.avatarUrl() != null) user.setAvatarUrl(request.avatarUrl());
        return mapper.user(users.save(user));
    }

    @Transactional
    public UserResponse spend(User user, SpendStatPointRequest request) {
        if (user.getStatPoints() <= 0) throw new IllegalArgumentException("No stat points available");
        switch (request.stat().toLowerCase()) {
            case "strength" -> user.setStrength(user.getStrength() + 1);
            case "intelligence" -> user.setIntelligence(user.getIntelligence() + 1);
            case "health" -> user.setHealth(user.getHealth() + 1);
            case "focus" -> user.setFocus(user.getFocus() + 1);
            case "discipline" -> user.setDiscipline(user.getDiscipline() + 1);
            default -> throw new IllegalArgumentException("Unknown stat");
        }
        user.setStatPoints(user.getStatPoints() - 1);
        return mapper.user(users.save(user));
    }
}
