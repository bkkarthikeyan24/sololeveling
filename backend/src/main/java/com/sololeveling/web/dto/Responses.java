package com.sololeveling.web.dto;

import com.sololeveling.domain.*;

import java.time.Instant;
import java.util.List;

public class Responses {
    public record AuthResponse(String token, UserResponse user) {}

    public record UserResponse(
            Long id, String username, String email, Role role, int level, int xp, int nextLevelXp,
            int statPoints, int coins, Rank rank, int currentStreak, int weeklyStreak, int monthlyStreak,
            String avatarUrl, Instant joinedAt, StatsResponse stats
    ) {}

    public record StatsResponse(int strength, int discipline, int intelligence, int health, int focus) {}

    public record QuestResponse(Long id, String title, String description, int xpReward, String statType,
                                boolean predefined, boolean active, Instant createdAt, boolean completedToday) {}

    public record CompletionResponse(QuestResponse quest, UserResponse user, boolean levelUp, List<String> unlockedAchievements) {}

    public record DailyQuestResponse(
            Long attemptId, DailyQuestType type, String title, String instructions, String prompt, String readingBody,
            String quizQuestion, int levelAtStart, int xpReward, int coinReward, int durationSeconds,
            int restSeconds, int totalSets, int completedSets, Instant startedAt, Instant nextActionAt,
            boolean claimed, Instant claimedAt
    ) {}

    public record DailyQuestClaimResponse(DailyQuestResponse quest, UserResponse user, boolean levelUp,
                                          List<String> unlockedAchievements) {}

    public record AchievementResponse(Long id, String code, String name, String description, int xpReward,
                                      boolean unlocked, Instant unlockedAt) {}

    public record SkillResponse(Long id, String code, String name, SkillCategory category, int pointCost,
                                String prerequisiteCode, boolean unlocked, boolean available) {}

    public record ChallengeResponse(Long id, String title, String description, int targetCount, int progress,
                                    int xpReward, int statPointReward, boolean completed) {}

    public record NotificationResponse(Long id, NotificationType type, String title, String message,
                                       boolean read, Instant createdAt) {}

    public record AnalyticsResponse(int totalXp, long totalTasks, int completionRate, List<Integer> xpHistory,
                                    List<String> labels, int level, int streak, StatsResponse stats) {}
}
