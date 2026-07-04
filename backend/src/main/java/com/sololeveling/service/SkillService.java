package com.sololeveling.service;

import com.sololeveling.domain.*;
import com.sololeveling.repository.*;
import com.sololeveling.web.dto.Responses.SkillResponse;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.stream.Collectors;
import java.util.List;

@Service
public class SkillService {
    private final SkillRepository skills;
    private final UserSkillRepository userSkills;
    private final UserRepository users;

    public SkillService(SkillRepository skills, UserSkillRepository userSkills, UserRepository users) {
        this.skills = skills;
        this.userSkills = userSkills;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<SkillResponse> list(User user) {
        Set<String> unlocked = userSkills.findByUser(user).stream().map(us -> us.getSkill().getCode()).collect(Collectors.toSet());
        return skills.findAll().stream().map(skill -> response(skill, unlocked)).toList();
    }

    @Transactional
    public SkillResponse unlock(User user, String code) {
        Skill skill = skills.findByCode(code).orElseThrow(() -> new EntityNotFoundException("Skill not found"));
        Set<String> unlocked = userSkills.findByUser(user).stream().map(us -> us.getSkill().getCode()).collect(Collectors.toSet());
        if (unlocked.contains(skill.getCode())) throw new IllegalArgumentException("Skill already unlocked");
        if (!available(skill, unlocked)) throw new IllegalArgumentException("Prerequisite skill is locked");
        if (user.getStatPoints() < skill.getPointCost()) throw new IllegalArgumentException("Not enough stat points");
        user.setStatPoints(user.getStatPoints() - skill.getPointCost());
        UserSkill userSkill = new UserSkill();
        userSkill.setUser(user);
        userSkill.setSkill(skill);
        userSkills.save(userSkill);
        users.save(user);
        unlocked.add(skill.getCode());
        return response(skill, unlocked);
    }

    private SkillResponse response(Skill skill, Set<String> unlocked) {
        boolean isUnlocked = unlocked.contains(skill.getCode());
        return new SkillResponse(skill.getId(), skill.getCode(), skill.getName(), skill.getCategory(),
                skill.getPointCost(), skill.getPrerequisiteCode(), isUnlocked, !isUnlocked && available(skill, unlocked));
    }

    private boolean available(Skill skill, Set<String> unlocked) {
        return skill.getPrerequisiteCode() == null || unlocked.contains(skill.getPrerequisiteCode());
    }
}
