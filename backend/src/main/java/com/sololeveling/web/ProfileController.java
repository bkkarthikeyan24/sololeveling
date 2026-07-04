package com.sololeveling.web;

import com.sololeveling.security.CurrentUser;
import com.sololeveling.service.Mapper;
import com.sololeveling.service.ProfileService;
import com.sololeveling.web.dto.Requests.ProfileUpdateRequest;
import com.sololeveling.web.dto.Requests.SpendStatPointRequest;
import com.sololeveling.web.dto.Responses.UserResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final CurrentUser currentUser;
    private final Mapper mapper;
    private final ProfileService profiles;

    public ProfileController(CurrentUser currentUser, Mapper mapper, ProfileService profiles) {
        this.currentUser = currentUser;
        this.mapper = mapper;
        this.profiles = profiles;
    }

    @GetMapping
    UserResponse me(Authentication authentication) {
        return mapper.user(currentUser.get(authentication));
    }

    @PutMapping
    UserResponse update(Authentication authentication, @RequestBody ProfileUpdateRequest request) {
        return profiles.update(currentUser.get(authentication), request);
    }

    @PostMapping("/stats/spend")
    UserResponse spend(Authentication authentication, @Valid @RequestBody SpendStatPointRequest request) {
        return profiles.spend(currentUser.get(authentication), request);
    }
}
