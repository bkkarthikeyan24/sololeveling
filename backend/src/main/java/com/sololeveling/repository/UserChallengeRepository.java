package com.sololeveling.repository;

import com.sololeveling.domain.User;
import com.sololeveling.domain.UserChallenge;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserChallengeRepository extends JpaRepository<UserChallenge, Long> {
    List<UserChallenge> findByUser(User user);
}
