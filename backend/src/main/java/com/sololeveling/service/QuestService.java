package com.sololeveling.service;

import com.sololeveling.domain.*;
import com.sololeveling.repository.*;
import com.sololeveling.web.dto.Requests.QuestRequest;
import com.sololeveling.web.dto.Responses.CompletionResponse;
import com.sololeveling.web.dto.Responses.QuestResponse;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class QuestService {
    private final QuestRepository quests;
    private final QuestCompletionRepository completions;
    private final UserRepository users;
    private final LevelingService leveling;
    private final AchievementService achievements;
    private final Mapper mapper;

    public QuestService(QuestRepository quests, QuestCompletionRepository completions, UserRepository users,
                        LevelingService leveling, AchievementService achievements, Mapper mapper) {
        this.quests = quests;
        this.completions = completions;
        this.users = users;
        this.leveling = leveling;
        this.achievements = achievements;
        this.mapper = mapper;
    }

    public List<QuestResponse> list(User user) {
        return quests.findByUserAndActiveTrueOrderByCreatedAtDesc(user).stream().map(mapper::quest).toList();
    }

    @Transactional
    public QuestResponse create(User user, QuestRequest request) {
        Quest quest = new Quest();
        quest.setUser(user);
        quest.setTitle(request.title());
        quest.setDescription(request.description());
        quest.setXpReward(request.xpReward() <= 0 ? 20 : request.xpReward());
        quest.setStatType(request.statType() == null ? "discipline" : request.statType().toLowerCase());
        quests.save(quest);
        return mapper.quest(quest);
    }

    @Transactional
    public CompletionResponse complete(User user, Long questId) {
        throw new IllegalArgumentException("XP is awarded only through verified daily quest completion");
    }

    @Transactional
    public void delete(User user, Long questId) {
        Quest quest = quests.findById(questId).orElseThrow(() -> new EntityNotFoundException("Quest not found"));
        if (!quest.getUser().getId().equals(user.getId())) throw new IllegalArgumentException("Quest does not belong to user");
        quest.setActive(false);
    }

    private void growStat(User user, String stat) {
        switch ((stat == null ? "" : stat.toLowerCase())) {
            case "strength" -> user.setStrength(user.getStrength() + 1);
            case "intelligence" -> user.setIntelligence(user.getIntelligence() + 1);
            case "health" -> user.setHealth(user.getHealth() + 1);
            case "focus" -> user.setFocus(user.getFocus() + 1);
            default -> user.setDiscipline(user.getDiscipline() + 1);
        }
    }
}
