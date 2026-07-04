package com.sololeveling.service;

import com.sololeveling.domain.*;
import com.sololeveling.repository.*;
import com.sololeveling.web.dto.Responses.*;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class DashboardService {
    private final QuestRepository quests;
    private final QuestCompletionRepository completions;
    private final AchievementRepository achievements;
    private final UserAchievementRepository userAchievements;
    private final ChallengeRepository challenges;
    private final UserChallengeRepository userChallenges;
    private final NotificationRepository notifications;
    private final Mapper mapper;

    public DashboardService(QuestRepository quests, QuestCompletionRepository completions, AchievementRepository achievements,
                            UserAchievementRepository userAchievements, ChallengeRepository challenges,
                            UserChallengeRepository userChallenges, NotificationRepository notifications, Mapper mapper) {
        this.quests = quests;
        this.completions = completions;
        this.achievements = achievements;
        this.userAchievements = userAchievements;
        this.challenges = challenges;
        this.userChallenges = userChallenges;
        this.notifications = notifications;
        this.mapper = mapper;
    }

    public AnalyticsResponse analytics(User user) {
        long totalTasks = completions.countByUser(user);
        long accountDays = Math.max(1, ChronoUnit.DAYS.between(user.getJoinedAt(), Instant.now()) + 1);
        long totalQuestSlots = accountDays * 4;
        int completionRate = (int) Math.min(100, Math.round((totalTasks * 100.0) / totalQuestSlots));
        List<Integer> xp = completions.findTop30ByUserOrderByCompletedAtDesc(user).stream().map(QuestCompletion::getXpGranted).toList();
        List<String> labels = completions.findTop30ByUserOrderByCompletedAtDesc(user).stream().map(c -> c.getCompletedDate().toString()).toList();
        return new AnalyticsResponse(completions.totalXpFromCompletions(user), totalTasks, completionRate, xp, labels,
                user.getLevel(), user.getCurrentStreak(), mapper.stats(user));
    }

    public List<AchievementResponse> achievements(User user) {
        var unlocked = userAchievements.findByUserOrderByUnlockedAtDesc(user);
        return achievements.findAll().stream().map(a -> {
            var match = unlocked.stream().filter(ua -> ua.getAchievement().getId().equals(a.getId())).findFirst();
            return new AchievementResponse(a.getId(), a.getCode(), a.getName(), a.getDescription(), a.getXpReward(),
                    match.isPresent(), match.map(UserAchievement::getUnlockedAt).orElse(null));
        }).toList();
    }

    public List<ChallengeResponse> challenges(User user) {
        var joined = userChallenges.findByUser(user);
        return challenges.findByActiveTrue().stream().map(challenge -> {
            var match = joined.stream().filter(uc -> uc.getChallenge().getId().equals(challenge.getId())).findFirst();
            return new ChallengeResponse(challenge.getId(), challenge.getTitle(), challenge.getDescription(), challenge.getTargetCount(),
                    match.map(UserChallenge::getProgress).orElse(0), challenge.getXpReward(), challenge.getStatPointReward(),
                    match.map(UserChallenge::isCompleted).orElse(false));
        }).toList();
    }

    public List<NotificationResponse> notifications(User user) {
        return notifications.findTop20ByUserOrderByCreatedAtDesc(user).stream()
                .map(n -> new NotificationResponse(n.getId(), n.getType(), n.getTitle(), n.getMessage(), n.isReadFlag(), n.getCreatedAt()))
                .toList();
    }
}
