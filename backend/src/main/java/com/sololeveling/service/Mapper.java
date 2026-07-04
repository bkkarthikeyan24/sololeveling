package com.sololeveling.service;

import com.sololeveling.domain.*;
import com.sololeveling.repository.QuestCompletionRepository;
import com.sololeveling.web.dto.Responses.*;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class Mapper {
    private final LevelingService leveling;
    private final QuestCompletionRepository completions;

    public Mapper(LevelingService leveling, QuestCompletionRepository completions) {
        this.leveling = leveling;
        this.completions = completions;
    }

    public UserResponse user(User user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole(),
                user.getLevel(), user.getXp(), leveling.xpRequiredFor(user.getLevel()), user.getStatPoints(),
                user.getCoins(), user.getRank(), user.getCurrentStreak(), user.getWeeklyStreak(), user.getMonthlyStreak(),
                user.getAvatarUrl(), user.getJoinedAt(), stats(user));
    }

    public StatsResponse stats(User user) {
        return new StatsResponse(user.getStrength(), user.getDiscipline(), user.getIntelligence(), user.getHealth(), user.getFocus());
    }

    public QuestResponse quest(Quest quest) {
        boolean done = completions.existsByQuestAndCompletedDate(quest, LocalDate.now());
        return new QuestResponse(quest.getId(), quest.getTitle(), quest.getDescription(), quest.getXpReward(),
                quest.getStatType(), quest.isPredefined(), quest.isActive(), quest.getCreatedAt(), done);
    }

    public DailyQuestResponse dailyQuest(DailyQuestAttempt attempt) {
        return new DailyQuestResponse(attempt.getId(), attempt.getType(), attempt.getTitle(), attempt.getInstructions(),
                attempt.getPrompt(), attempt.getReadingBody(), attempt.getQuizQuestion(), attempt.getLevelAtStart(),
                attempt.getXpReward(), attempt.getCoinReward(), attempt.getDurationSeconds(), attempt.getRestSeconds(),
                attempt.getTotalSets(), attempt.getCompletedSets(), attempt.getStartedAt(), attempt.getNextActionAt(),
                attempt.getClaimedAt() != null, attempt.getClaimedAt());
    }
}
