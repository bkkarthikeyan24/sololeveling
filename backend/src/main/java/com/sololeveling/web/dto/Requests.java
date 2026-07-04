package com.sololeveling.web.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class Requests {
    public record RegisterRequest(
            @NotBlank @Size(min = 3, max = 80) String username,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 120) String password
    ) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record ProfileUpdateRequest(String username, String avatarUrl) {}

    public record QuestRequest(
            @NotBlank @Size(max = 120) String title,
            @Size(max = 500) String description,
            @Min(0) @Max(35) int xpReward,
            String statType
    ) {}

    public record SpendStatPointRequest(@NotBlank String stat) {}

    public record UnlockSkillRequest(@NotBlank String skillCode) {}

    public record CodingAnswerRequest(@NotBlank String answer) {}

    public record ReadingQuizRequest(@NotBlank String answer) {}

    public record NotificationRequest(@NotBlank String title, @NotBlank String message, @NotBlank String type) {}
}
