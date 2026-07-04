package com.sololeveling.repository;

import com.sololeveling.domain.DailyQuestAttempt;
import com.sololeveling.domain.DailyQuestType;
import com.sololeveling.domain.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyQuestAttemptRepository extends JpaRepository<DailyQuestAttempt, Long> {
    Optional<DailyQuestAttempt> findByUserAndTypeAndQuestDate(User user, DailyQuestType type, LocalDate questDate);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from DailyQuestAttempt a where a.id = :id")
    Optional<DailyQuestAttempt> findLockedById(@Param("id") Long id);
    List<DailyQuestAttempt> findByUserAndQuestDateOrderByType(User user, LocalDate questDate);
    long countByUserAndQuestDateAndClaimedAtIsNotNull(User user, LocalDate questDate);
}
