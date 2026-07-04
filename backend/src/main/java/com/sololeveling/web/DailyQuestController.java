package com.sololeveling.web;

import com.sololeveling.security.CurrentUser;
import com.sololeveling.service.DailyQuestService;
import com.sololeveling.web.dto.Requests.CodingAnswerRequest;
import com.sololeveling.web.dto.Requests.ReadingQuizRequest;
import com.sololeveling.web.dto.Responses.DailyQuestClaimResponse;
import com.sololeveling.web.dto.Responses.DailyQuestResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/daily-quests")
public class DailyQuestController {
    private final CurrentUser currentUser;
    private final DailyQuestService dailyQuests;

    public DailyQuestController(CurrentUser currentUser, DailyQuestService dailyQuests) {
        this.currentUser = currentUser;
        this.dailyQuests = dailyQuests;
    }

    @GetMapping
    List<DailyQuestResponse> today(Authentication authentication) {
        return dailyQuests.today(currentUser.get(authentication));
    }

    @PostMapping("/{id}/exercise/set")
    DailyQuestClaimResponse completeExerciseSet(Authentication authentication, @PathVariable Long id) {
        return dailyQuests.completeExerciseSet(currentUser.get(authentication), id);
    }

    @PostMapping("/{id}/coding/submit")
    DailyQuestClaimResponse submitCoding(Authentication authentication, @PathVariable Long id,
                                         @Valid @RequestBody CodingAnswerRequest request) {
        return dailyQuests.submitCoding(currentUser.get(authentication), id, request.answer());
    }

    @PostMapping("/{id}/meditation/finish")
    DailyQuestClaimResponse finishMeditation(Authentication authentication, @PathVariable Long id) {
        return dailyQuests.finishMeditation(currentUser.get(authentication), id);
    }

    @PostMapping("/{id}/reading/submit")
    DailyQuestClaimResponse submitReading(Authentication authentication, @PathVariable Long id,
                                          @Valid @RequestBody ReadingQuizRequest request) {
        return dailyQuests.submitReading(currentUser.get(authentication), id, request.answer());
    }

    @PostMapping("/{id}/water/drink")
    DailyQuestClaimResponse recordWaterIntake(Authentication authentication, @PathVariable Long id) {
        return dailyQuests.recordWaterIntake(currentUser.get(authentication), id);
    }

    @PostMapping("/{id}/walking/complete")
    DailyQuestClaimResponse completeWalking(Authentication authentication, @PathVariable Long id) {
        return dailyQuests.completeWalking(currentUser.get(authentication), id);
    }
}
