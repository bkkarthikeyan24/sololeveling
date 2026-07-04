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
@Table(name = "quest_completions", uniqueConstraints = {
        @UniqueConstraint(name = "uk_quest_completion_day", columnNames = {"quest_id", "completed_date"}),
        @UniqueConstraint(name = "uk_daily_completion_day", columnNames = {"user_id", "daily_quest_type", "completed_date"})
})
public class QuestCompletion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quest_id", nullable = true)
    private Quest quest;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "completed_date", nullable = false)
    private LocalDate completedDate;

    @Column(nullable = false)
    private int xpGranted;

    @Column(nullable = false, columnDefinition = "int default 0")
    private int coinsGranted = 0;

    @Column(name = "daily_quest_type", length = 40)
    private String dailyQuestType;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant completedAt;
}
