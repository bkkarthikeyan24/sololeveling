package com.sololeveling.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_users_email", columnList = "email", unique = true),
        @Index(name = "idx_users_username", columnList = "username", unique = true)
})
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String username;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role = Role.USER;

    @Column(nullable = false)
    private int level = 1;

    @Column(nullable = false)
    private int xp = 0;

    @Column(nullable = false)
    private int statPoints = 0;

    @Column(nullable = false, columnDefinition = "int default 0")
    private int coins = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "user_rank", nullable = false, length = 4)
    private Rank rank = Rank.E;

    @Column(nullable = false)
    private int currentStreak = 0;

    @Column(nullable = false)
    private int weeklyStreak = 0;

    @Column(nullable = false)
    private int monthlyStreak = 0;

    private String avatarUrl;

    @Column(nullable = false)
    private int strength = 1;

    @Column(nullable = false)
    private int discipline = 1;

    @Column(nullable = false)
    private int intelligence = 1;

    @Column(nullable = false)
    private int health = 1;

    @Column(nullable = false)
    private int focus = 1;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant joinedAt;
}
