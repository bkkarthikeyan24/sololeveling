package com.sololeveling.repository;

import com.sololeveling.domain.Achievement;
import com.sololeveling.domain.User;
import com.sololeveling.domain.UserAchievement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserAchievementRepository extends JpaRepository<UserAchievement, Long> {
    boolean existsByUserAndAchievement(User user, Achievement achievement);
    List<UserAchievement> findByUserOrderByUnlockedAtDesc(User user);
}
