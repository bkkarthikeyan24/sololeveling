package com.sololeveling.service;

import com.sololeveling.domain.Rank;
import com.sololeveling.domain.User;
import org.springframework.stereotype.Service;

@Service
public class LevelingService {
    public int xpRequiredFor(int level) {
        return 100 + (level - 1) * 65 + (level * level * 5);
    }

    public boolean addXp(User user, int xp) {
        boolean leveled = false;
        user.setXp(user.getXp() + xp);
        while (user.getXp() >= xpRequiredFor(user.getLevel())) {
            user.setXp(user.getXp() - xpRequiredFor(user.getLevel()));
            user.setLevel(user.getLevel() + 1);
            user.setStatPoints(user.getStatPoints() + 3);
            leveled = true;
        }
        user.setRank(rankFor(user.getLevel()));
        return leveled;
    }

    private Rank rankFor(int level) {
        if (level >= 50) return Rank.SS;
        if (level >= 35) return Rank.S;
        if (level >= 25) return Rank.A;
        if (level >= 15) return Rank.B;
        if (level >= 8) return Rank.C;
        if (level >= 4) return Rank.D;
        return Rank.E;
    }
}
