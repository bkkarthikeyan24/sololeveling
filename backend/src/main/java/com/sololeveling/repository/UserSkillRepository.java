package com.sololeveling.repository;

import com.sololeveling.domain.Skill;
import com.sololeveling.domain.User;
import com.sololeveling.domain.UserSkill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserSkillRepository extends JpaRepository<UserSkill, Long> {
    boolean existsByUserAndSkill(User user, Skill skill);
    List<UserSkill> findByUser(User user);
}
