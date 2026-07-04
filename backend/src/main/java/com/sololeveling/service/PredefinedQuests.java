package com.sololeveling.service;

import com.sololeveling.domain.Quest;
import com.sololeveling.domain.User;

import java.util.List;

final class PredefinedQuests {
    private PredefinedQuests() {}

    static List<Quest> createFor(User user) {
        return List.of(
                quest(user, "Exercise", "Move your body with a focused workout.", 35, "strength"),
                quest(user, "Study", "Complete a deep learning session.", 30, "intelligence"),
                quest(user, "Read books", "Read pages that sharpen your mind.", 25, "focus"),
                quest(user, "Meditation", "Train calm attention and recovery.", 20, "discipline"),
                quest(user, "Coding practice", "Build or solve one practical coding challenge.", 35, "intelligence"),
                quest(user, "Water intake", "Hit your hydration goal for the day.", 15, "health")
        );
    }

    private static Quest quest(User user, String title, String description, int xp, String stat) {
        Quest quest = new Quest();
        quest.setUser(user);
        quest.setTitle(title);
        quest.setDescription(description);
        quest.setXpReward(xp);
        quest.setStatType(stat);
        quest.setPredefined(true);
        return quest;
    }
}
