package com.sololeveling.repository;

import com.sololeveling.domain.Quest;
import com.sololeveling.domain.QuestCompletion;
import com.sololeveling.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface QuestCompletionRepository extends JpaRepository<QuestCompletion, Long> {
    boolean existsByQuestAndCompletedDate(Quest quest, LocalDate completedDate);
    long countByUser(User user);
    long countByUserAndCompletedDate(User user, LocalDate completedDate);
    List<QuestCompletion> findTop30ByUserOrderByCompletedAtDesc(User user);

    @Query("select coalesce(sum(qc.xpGranted), 0) from QuestCompletion qc where qc.user = :user")
    int totalXpFromCompletions(User user);
}
