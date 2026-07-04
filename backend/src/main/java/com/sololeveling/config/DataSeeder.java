package com.sololeveling.config;

import com.sololeveling.domain.*;
import com.sololeveling.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private final AchievementRepository achievements;
    private final SkillRepository skills;
    private final ChallengeRepository challenges;

    public DataSeeder(AchievementRepository achievements, SkillRepository skills, ChallengeRepository challenges) {
        this.achievements = achievements;
        this.skills = skills;
        this.challenges = challenges;
    }

    @Override
    public void run(String... args) {
        seedAchievements();
        seedSkills();
        seedChallenges();
    }

    private void seedAchievements() {
        if (achievements.count() > 0) return;
        List.of(
                achievement("FIRST_QUEST", "First Quest Completed", "Complete your first daily quest.", 25),
                achievement("STREAK_7", "7 Day Streak", "Stay consistent for seven days.", 75),
                achievement("STREAK_30", "30 Day Streak", "Build a month of momentum.", 250),
                achievement("TASKS_100", "100 Tasks Completed", "Complete one hundred real-life quests.", 300),
                achievement("LEVEL_10", "Level 10", "Reach level 10.", 150),
                achievement("LEVEL_25", "Level 25", "Reach level 25.", 400),
                achievement("LEVEL_50", "Level 50", "Reach level 50.", 1000)
        ).forEach(achievements::save);
    }

    private void seedSkills() {
        if (skills.count() > 0) return;
        List.of(
                skill("MIND_FOCUS_I", "Focused Reading", SkillCategory.MIND, 1, null),
                skill("MIND_DEEP_WORK", "Deep Work", SkillCategory.MIND, 2, "MIND_FOCUS_I"),
                skill("BODY_FOUNDATION", "Body Foundation", SkillCategory.BODY, 1, null),
                skill("BODY_CONDITIONING", "Conditioning", SkillCategory.BODY, 2, "BODY_FOUNDATION"),
                skill("CAREER_PRACTICE", "Daily Practice", SkillCategory.CAREER, 1, null),
                skill("CAREER_PORTFOLIO", "Portfolio Builder", SkillCategory.CAREER, 2, "CAREER_PRACTICE"),
                skill("DISCIPLINE_WAKE", "Early Start", SkillCategory.DISCIPLINE, 1, null),
                skill("DISCIPLINE_STREAK", "Streak Shield", SkillCategory.DISCIPLINE, 3, "DISCIPLINE_WAKE")
        ).forEach(skills::save);
    }

    private void seedChallenges() {
        if (challenges.count() > 0) return;
        List.of(
                challenge("Seven Day Clear", "Complete all active daily quests for 7 days.", 7, 500, 5),
                challenge("Iron Routine", "Exercise daily for 14 days.", 14, 650, 4),
                challenge("Scholar Week", "Study two focused hours per day for a week.", 7, 600, 4)
        ).forEach(challenges::save);
    }

    private Achievement achievement(String code, String name, String description, int xp) {
        Achievement a = new Achievement();
        a.setCode(code);
        a.setName(name);
        a.setDescription(description);
        a.setXpReward(xp);
        return a;
    }

    private Skill skill(String code, String name, SkillCategory category, int cost, String prerequisite) {
        Skill s = new Skill();
        s.setCode(code);
        s.setName(name);
        s.setCategory(category);
        s.setPointCost(cost);
        s.setPrerequisiteCode(prerequisite);
        return s;
    }

    private Challenge challenge(String title, String description, int target, int xp, int statPoints) {
        Challenge c = new Challenge();
        c.setTitle(title);
        c.setDescription(description);
        c.setTargetCount(target);
        c.setXpReward(xp);
        c.setStatPointReward(statPoints);
        return c;
    }
}
