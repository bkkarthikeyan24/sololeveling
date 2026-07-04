package com.sololeveling.service;

import com.sololeveling.domain.*;
import com.sololeveling.repository.DailyQuestAttemptRepository;
import com.sololeveling.repository.QuestCompletionRepository;
import com.sololeveling.repository.UserRepository;
import com.sololeveling.web.dto.Responses.DailyQuestClaimResponse;
import com.sololeveling.web.dto.Responses.DailyQuestResponse;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;

@Service
public class DailyQuestService {
    private final DailyQuestAttemptRepository attempts;
    private final QuestCompletionRepository completions;
    private final UserRepository users;
    private final LevelingService leveling;
    private final AchievementService achievements;
    private final Mapper mapper;

    public DailyQuestService(DailyQuestAttemptRepository attempts, QuestCompletionRepository completions,
                             UserRepository users, LevelingService leveling, AchievementService achievements,
                             Mapper mapper) {
        this.attempts = attempts;
        this.completions = completions;
        this.users = users;
        this.leveling = leveling;
        this.achievements = achievements;
        this.mapper = mapper;
    }

    @Transactional
    public List<DailyQuestResponse> today(User user) {
        LocalDate today = LocalDate.now();
        for (DailyQuestType type : DailyQuestType.values()) {
            attempts.findByUserAndTypeAndQuestDate(user, type, today).orElseGet(() -> attempts.save(create(user, type, today)));
        }
        return attempts.findByUserAndQuestDateOrderByType(user, today).stream().map(mapper::dailyQuest).toList();
    }

    @Transactional
    public DailyQuestClaimResponse completeExerciseSet(User user, Long attemptId) {
        DailyQuestAttempt attempt = requireAttempt(user, attemptId, DailyQuestType.EXERCISE);
        ensureUnclaimed(attempt);
        Instant now = Instant.now();
        if (now.isBefore(attempt.getNextActionAt())) {
            throw new IllegalArgumentException("Exercise set timer is still running");
        }
        attempt.setCompletedSets(attempt.getCompletedSets() + 1);
        if (attempt.getCompletedSets() < attempt.getTotalSets()) {
            attempt.setNextActionAt(now.plus(attempt.getRestSeconds() + attempt.getDurationSeconds(), ChronoUnit.SECONDS));
            return new DailyQuestClaimResponse(mapper.dailyQuest(attempt), mapper.user(user), false, List.of());
        }
        return grant(user, attempt, "strength");
    }

    @Transactional
    public DailyQuestClaimResponse submitCoding(User user, Long attemptId, String answer) {
        DailyQuestAttempt attempt = requireAttempt(user, attemptId, DailyQuestType.CODING);
        ensureUnclaimed(attempt);
        if (!normalize(answer).equals(normalize(attempt.getExpectedAnswer()))) {
            throw new IllegalArgumentException("Incorrect answer. Debug it and try again.");
        }
        return grant(user, attempt, "intelligence");
    }

    @Transactional
    public DailyQuestClaimResponse finishMeditation(User user, Long attemptId) {
        DailyQuestAttempt attempt = requireAttempt(user, attemptId, DailyQuestType.MEDITATION);
        ensureUnclaimed(attempt);
        if (Instant.now().isBefore(attempt.getNextActionAt())) {
            throw new IllegalArgumentException("Meditation timer has not finished");
        }
        return grant(user, attempt, "discipline");
    }

    @Transactional
    public DailyQuestClaimResponse submitReading(User user, Long attemptId, String answer) {
        DailyQuestAttempt attempt = requireAttempt(user, attemptId, DailyQuestType.READING);
        ensureUnclaimed(attempt);
        if (Instant.now().isBefore(attempt.getNextActionAt())) {
            throw new IllegalArgumentException("Reading timer has not finished");
        }
        if (!normalize(answer).equals(normalize(attempt.getQuizAnswer()))) {
            throw new IllegalArgumentException("Quiz answer is incorrect");
        }
        return grant(user, attempt, "focus");
    }

    @Transactional
    public DailyQuestClaimResponse recordWaterIntake(User user, Long attemptId) {
        DailyQuestAttempt attempt = requireAttempt(user, attemptId, DailyQuestType.WATER_INTAKE);
        ensureUnclaimed(attempt);
        attempt.setCompletedSets(attempt.getCompletedSets() + 1);
        if (attempt.getCompletedSets() < attempt.getTotalSets()) {
            attempts.save(attempt);
            return new DailyQuestClaimResponse(mapper.dailyQuest(attempt), mapper.user(user), false, List.of());
        }
        return grant(user, attempt, "health");
    }

    @Transactional
    public DailyQuestClaimResponse completeWalking(User user, Long attemptId) {
        DailyQuestAttempt attempt = requireAttempt(user, attemptId, DailyQuestType.WALKING);
        ensureUnclaimed(attempt);
        attempt.setCompletedSets(1);
        return grant(user, attempt, "discipline");
    }

    private DailyQuestAttempt create(User user, DailyQuestType type, LocalDate date) {
        int level = Math.max(1, user.getLevel());
        int tier = Math.min(8, 1 + level / 5);
        int xp = 35 + tier * 15;
        int coins = 10 + tier * 5;
        Instant now = Instant.now();
        DailyQuestAttempt attempt = new DailyQuestAttempt();
        attempt.setUser(user);
        attempt.setType(type);
        attempt.setQuestDate(date);
        attempt.setLevelAtStart(level);
        attempt.setXpReward(xp);
        attempt.setCoinReward(coins);
        attempt.setStartedAt(now);
        attempt.setCompletedSets(0);
        switch (type) {
            case EXERCISE -> configureExercise(attempt, tier, now);
            case CODING -> configureCoding(attempt, tier, date, now);
            case MEDITATION -> configureMeditation(attempt, tier, now);
            case READING -> configureReading(attempt, tier, date, now);
            case WATER_INTAKE -> configureWaterIntake(attempt, tier, now);
            case WALKING -> configureWalking(attempt, tier, user.getLevel(), now);
        }
        return attempt;
    }

    private void configureExercise(DailyQuestAttempt attempt, int tier, Instant now) {
        int sets = 2 + Math.min(4, tier);
        int work = 20 + tier * 10;
        int rest = 15 + tier * 5;
        int reps = 8 + tier * 2;
        attempt.setTitle("Exercise");
        attempt.setInstructions("Complete " + sets + " sets: " + reps + " squats, " + reps + " push-up reps, and " + reps + " core reps. Use the set timer and rest fully between sets.");
        attempt.setDurationSeconds(work);
        attempt.setRestSeconds(rest);
        attempt.setTotalSets(sets);
        attempt.setNextActionAt(now.plus(work, ChronoUnit.SECONDS));
    }

    private void configureCoding(DailyQuestAttempt attempt, int tier, LocalDate date, Instant now) {
        CodingChallenge challenge = codingChallenge(tier, date.getDayOfYear());
        attempt.setTitle("Coding");
        attempt.setInstructions(challenge.topic());
        attempt.setPrompt(challenge.prompt());
        attempt.setExpectedAnswer(challenge.answer());
        attempt.setDurationSeconds(0);
        attempt.setRestSeconds(0);
        attempt.setTotalSets(1);
        attempt.setNextActionAt(now);
    }

    private void configureMeditation(DailyQuestAttempt attempt, int tier, Instant now) {
        int duration = 60 + tier * 45;
        attempt.setTitle("Meditation");
        attempt.setInstructions("Complete the full breathing timer without skipping. XP unlocks only after server time reaches the end.");
        attempt.setDurationSeconds(duration);
        attempt.setRestSeconds(0);
        attempt.setTotalSets(1);
        attempt.setNextActionAt(now.plus(duration, ChronoUnit.SECONDS));
    }

    private void configureReading(DailyQuestAttempt attempt, int tier, LocalDate date, Instant now) {
        ReadingChallenge reading = readingChallenge(date.getDayOfYear());
        int duration = 75 + tier * 30;
        attempt.setTitle("Reading");
        attempt.setInstructions("Read today's short article, wait for the reading timer, then pass the quiz.");
        attempt.setReadingBody(reading.body());
        attempt.setQuizQuestion(reading.question());
        attempt.setQuizAnswer(reading.answer());
        attempt.setDurationSeconds(duration);
        attempt.setRestSeconds(0);
        attempt.setTotalSets(1);
        attempt.setNextActionAt(now.plus(duration, ChronoUnit.SECONDS));
    }

    private void configureWaterIntake(DailyQuestAttempt attempt, int tier, Instant now) {
        attempt.setTitle("Water Intake");
        attempt.setInstructions("Drink a cup (250ml) of water. Stay hydrated throughout the day to reach 8 cups.");
        attempt.setDurationSeconds(0);
        attempt.setRestSeconds(0);
        attempt.setTotalSets(8);
        attempt.setNextActionAt(now);
    }

    private void configureWalking(DailyQuestAttempt attempt, int tier, int level, Instant now) {
        int targetSteps = 5000 + level * 200;
        attempt.setTitle("Walking Steps");
        attempt.setInstructions("Walk " + targetSteps + " steps today to maintain your health and endurance.");
        attempt.setDurationSeconds(0);
        attempt.setRestSeconds(0);
        attempt.setTotalSets(1);
        attempt.setNextActionAt(now);
    }

    private DailyQuestAttempt requireAttempt(User user, Long attemptId, DailyQuestType type) {
        DailyQuestAttempt attempt = attempts.findLockedById(attemptId)
                .orElseThrow(() -> new EntityNotFoundException("Daily quest not found"));
        if (!attempt.getUser().getId().equals(user.getId())) throw new IllegalArgumentException("Daily quest does not belong to user");
        if (attempt.getType() != type) throw new IllegalArgumentException("Wrong daily quest type");
        if (!attempt.getQuestDate().equals(LocalDate.now())) throw new IllegalArgumentException("Daily quest expired");
        return attempt;
    }

    private void ensureUnclaimed(DailyQuestAttempt attempt) {
        if (attempt.getClaimedAt() != null) throw new IllegalArgumentException("Daily quest already claimed");
    }

    private DailyQuestClaimResponse grant(User user, DailyQuestAttempt attempt, String stat) {
        boolean firstClaimToday = completions.countByUserAndCompletedDate(user, LocalDate.now()) == 0;
        attempt.setClaimedAt(Instant.now());
        QuestCompletion completion = new QuestCompletion();
        completion.setUser(user);
        completion.setCompletedDate(LocalDate.now());
        completion.setXpGranted(attempt.getXpReward());
        completion.setCoinsGranted(attempt.getCoinReward());
        completion.setDailyQuestType(attempt.getType().name());
        completions.save(completion);
        growStat(user, stat);
        user.setCoins(user.getCoins() + attempt.getCoinReward());
        boolean levelUp = leveling.addXp(user, attempt.getXpReward());
        if (firstClaimToday) {
            user.setCurrentStreak(user.getCurrentStreak() + 1);
            user.setWeeklyStreak(Math.min(7, user.getWeeklyStreak() + 1));
            user.setMonthlyStreak(Math.min(30, user.getMonthlyStreak() + 1));
        }
        users.save(user);
        List<String> unlocked = achievements.evaluate(user);
        return new DailyQuestClaimResponse(mapper.dailyQuest(attempt), mapper.user(user), levelUp, unlocked);
    }

    private void growStat(User user, String stat) {
        switch (stat) {
            case "strength" -> user.setStrength(user.getStrength() + 1);
            case "intelligence" -> user.setIntelligence(user.getIntelligence() + 1);
            case "health" -> user.setHealth(user.getHealth() + 1);
            case "focus" -> user.setFocus(user.getFocus() + 1);
            default -> user.setDiscipline(user.getDiscipline() + 1);
        }
    }

    private CodingChallenge codingChallenge(int tier, int day) {
        List<CodingChallenge> challenges = List.of(
                new CodingChallenge("Debugging", "What value fixes this bug? const total = [1,2,3].reduce((a,b) => a + b, __);", "0"),
                new CodingChallenge("Logic", "A loop runs i = 0; i < 5; i++. How many times does it execute?", "5"),
                new CodingChallenge("Java", "Which Java keyword creates a subclass: class Mage ____ Hunter?", "extends"),
                new CodingChallenge("SQL", "Fill the SQL keyword: SELECT name FROM users ____ level >= 10;", "where"),
                new CodingChallenge("React", "Which React hook stores component state?", "useState"),
                new CodingChallenge("Spring Boot", "Which annotation marks a REST controller?", "@RestController"),
                new CodingChallenge("Algorithms", "What is the Big-O time for binary search?", "O(log n)")
        );
        return challenges.get(Math.floorMod(day + tier - 1, challenges.size()));
    }

    private ReadingChallenge readingChallenge(int day) {
        List<ReadingChallenge> readings = List.of(
                new ReadingChallenge("A hunter improves by keeping one promise at a time. Small completions become proof, and proof becomes confidence. The system rewards the person who returns tomorrow.",
                        "What builds confidence in the story?", "proof"),
                new ReadingChallenge("Discipline is not loud. It is the quiet decision to start before motivation arrives. Every finished task turns resistance into experience.",
                        "What arrives after the decision to start?", "motivation"),
                new ReadingChallenge("Progress tracking matters because memory is generous with excuses. A written record shows the truth and helps the next action become obvious.",
                        "What shows the truth?", "record")
        );
        return readings.get(Math.floorMod(day, readings.size()));
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
    }

    private record CodingChallenge(String topic, String prompt, String answer) {}
    private record ReadingChallenge(String body, String question, String answer) {}
}
