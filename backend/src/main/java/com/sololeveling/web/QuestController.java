package com.sololeveling.web;

import com.sololeveling.security.CurrentUser;
import com.sololeveling.service.QuestService;
import com.sololeveling.web.dto.Requests.QuestRequest;
import com.sololeveling.web.dto.Responses.CompletionResponse;
import com.sololeveling.web.dto.Responses.QuestResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quests")
public class QuestController {
    private final CurrentUser currentUser;
    private final QuestService quests;

    public QuestController(CurrentUser currentUser, QuestService quests) {
        this.currentUser = currentUser;
        this.quests = quests;
    }

    @GetMapping
    List<QuestResponse> list(Authentication authentication) {
        return quests.list(currentUser.get(authentication));
    }

    @PostMapping
    QuestResponse create(Authentication authentication, @Valid @RequestBody QuestRequest request) {
        return quests.create(currentUser.get(authentication), request);
    }

    @PostMapping("/{id}/complete")
    CompletionResponse complete(Authentication authentication, @PathVariable Long id) {
        return quests.complete(currentUser.get(authentication), id);
    }

    @DeleteMapping("/{id}")
    void delete(Authentication authentication, @PathVariable Long id) {
        quests.delete(currentUser.get(authentication), id);
    }
}
