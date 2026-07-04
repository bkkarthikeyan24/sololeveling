package com.sololeveling.repository;

import com.sololeveling.domain.Quest;
import com.sololeveling.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestRepository extends JpaRepository<Quest, Long> {
    List<Quest> findByUserAndActiveTrueOrderByCreatedAtDesc(User user);
}
