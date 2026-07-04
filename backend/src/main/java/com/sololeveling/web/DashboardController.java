package com.sololeveling.web;

import com.sololeveling.security.CurrentUser;
import com.sololeveling.service.DashboardService;
import com.sololeveling.service.SkillService;
import com.sololeveling.web.dto.Requests.UnlockSkillRequest;
import com.sololeveling.web.dto.Responses.*;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class DashboardController {
    private final CurrentUser currentUser;
    private final DashboardService dashboard;
    private final SkillService skills;

    public DashboardController(CurrentUser currentUser, DashboardService dashboard, SkillService skills) {
        this.currentUser = currentUser;
        this.dashboard = dashboard;
        this.skills = skills;
    }

    @GetMapping("/analytics")
    AnalyticsResponse analytics(Authentication authentication) {
        return dashboard.analytics(currentUser.get(authentication));
    }

    @GetMapping("/achievements")
    List<AchievementResponse> achievements(Authentication authentication) {
        return dashboard.achievements(currentUser.get(authentication));
    }

    @GetMapping("/skills")
    List<SkillResponse> skills(Authentication authentication) {
        return skills.list(currentUser.get(authentication));
    }

    @PostMapping("/skills/unlock")
    SkillResponse unlockSkill(Authentication authentication, @Valid @RequestBody UnlockSkillRequest request) {
        return skills.unlock(currentUser.get(authentication), request.skillCode());
    }

    @GetMapping("/challenges")
    List<ChallengeResponse> challenges(Authentication authentication) {
        return dashboard.challenges(currentUser.get(authentication));
    }

    @GetMapping("/notifications")
    List<NotificationResponse> notifications(Authentication authentication) {
        return dashboard.notifications(currentUser.get(authentication));
    }
}
