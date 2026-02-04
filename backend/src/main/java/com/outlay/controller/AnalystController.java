package com.outlay.controller;

import com.outlay.dto.request.AnalystChatRequest;
import com.outlay.dto.response.AnalystResponse;
import com.outlay.model.User;
import com.outlay.service.AnalystService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analyst")
@RequiredArgsConstructor
public class AnalystController {

    private final AnalystService analystService;

    @PostMapping("/chat")
    public ResponseEntity<AnalystResponse> chat(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody AnalystChatRequest request
    ) {
        return ResponseEntity.ok(analystService.chat(user.getId(), request.getMessage()));
    }

    @GetMapping("/history")
    public ResponseEntity<List<Map<String, String>>> getHistory(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(List.of());
    }

    @DeleteMapping("/history")
    public ResponseEntity<Void> clearHistory(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/suggestions")
    public ResponseEntity<List<String>> getSuggestions(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(analystService.getSuggestedQuestions());
    }
}
