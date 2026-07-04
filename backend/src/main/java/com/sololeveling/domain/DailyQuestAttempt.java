package com.sololeveling.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "daily_quest_attempts", uniqueConstraints = {
        @UniqueConstraint(name = "uk_daily_quest_attempt", columnNames = {"user_id", "quest_type", "quest_date"})
})
public class DailyQuestAttempt {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "quest_type", nullable = false, length = 24)
    private DailyQuestType type;

    @Column(name = "quest_date", nullable = false)
    private LocalDate questDate;

    @Column(nullable = false)
    private int levelAtStart;

    @Column(nullable = false)
    private int xpReward;

    @Column(nullable = false)
    private int coinReward;

    @Column(nullable = false)
    private int durationSeconds;

    @Column(nullable = false)
    private int restSeconds;

    @Column(nullable = false)
    private int totalSets;

    @Column(nullable = false)
    private int completedSets;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 1200)
    private String instructions;

    @Column(length = 1200)
    private String prompt;

    @Column(length = 300)
    private String expectedAnswer;

    @Column(length = 1200)
    private String readingBody;

    @Column(length = 300)
    private String quizQuestion;

    @Column(length = 300)
    private String quizAnswer;

    @Column(nullable = false)
    private Instant startedAt;

    @Column(nullable = false)
    private Instant nextActionAt;

    private Instant claimedAt;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;
}
