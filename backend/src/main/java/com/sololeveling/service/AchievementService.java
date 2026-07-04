package com.sololeveling.service;

import com.sololeveling.domain.*;
import com.sololeveling.repository.*;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class AchievementService {
    private final AchievementRepository achievements;
    private final UserAchievementRepository userAchievements;
    private final QuestCompletionRepository completions;
    private final NotificationRepository notifications;

    public AchievementService(AchievementRepository achievements, UserAchievementRepository userAchievements,
                              QuestCompletionRepository completions, NotificationRepository notifications) {
        this.achievements = achievements;
        this.userAchievements = userAchievements;
        this.completions = completions;
        this.notifications = notifications;
    }

    public List<String> evaluate(User user) {
        List<String> unlocked = new ArrayList<>();
        long tasks = completions.countByUser(user);
        unlockIf(user, "FIRST_QUEST", tasks >= 1, unlocked);
        unlockIf(user, "STREAK_7", user.getCurrentStreak() >= 7, unlocked);
        unlockIf(user, "STREAK_30", user.getCurrentStreak() >= 30, unlocked);
        unlockIf(user, "TASKS_100", tasks >= 100, unlocked);
        unlockIf(user, "LEVEL_10", user.getLevel() >= 10, unlocked);
        unlockIf(user, "LEVEL_25", user.getLevel() >= 25, unlocked);
        unlockIf(user, "LEVEL_50", user.getLevel() >= 50, unlocked);
        return unlocked;
    }

    private void unlockIf(User user, String code, boolean condition, List<String> unlocked) {
        if (!condition) return;
        achievements.findByCode(code).ifPresent(achievement -> {
            if (!userAchievements.existsByUserAndAchievement(user, achievement)) {
                UserAchievement ua = new UserAchievement();
                ua.setUser(user);
                ua.setAchievement(achievement);
                userAchievements.save(ua);
                unlocked.add(achievement.getName());
                Notification notification = new Notification();
                notification.setUser(user);
                notification.setType(NotificationType.ACHIEVEMENT_UNLOCKED);
                notification.setTitle("Achievement unlocked");
                notification.setMessage(achievement.getName());
                notifications.save(notification);
            }
        });
    }
}
