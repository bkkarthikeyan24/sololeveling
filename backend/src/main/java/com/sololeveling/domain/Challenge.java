package com.sololeveling.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "challenges")
public class Challenge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 140)
    private String title;

    @Column(nullable = false, length = 600)
    private String description;

    @Column(nullable = false)
    private int targetCount;

    @Column(nullable = false)
    private int xpReward;

    @Column(nullable = false)
    private int statPointReward;

    @Column(nullable = false)
    private boolean active = true;
}
