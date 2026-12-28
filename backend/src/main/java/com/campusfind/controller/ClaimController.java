package com.campusfind.controller;

import com.campusfind.dto.ClaimRequest;
import com.campusfind.dto.ClaimResponse;
import com.campusfind.security.SecurityUtils;
import com.campusfind.service.ClaimService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/claims")
@RequiredArgsConstructor
public class ClaimController {

    private final ClaimService claimService;

    @PostMapping
    public ResponseEntity<ClaimResponse> createClaim(@Valid @RequestBody ClaimRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(claimService.createClaim(request, userId));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ClaimResponse>> getMyClaims() {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(claimService.getClaimsByUser(userId));
    }

    @GetMapping("/item/{itemId}")
    public ResponseEntity<List<ClaimResponse>> getClaimsByItem(@PathVariable String itemId) {
        return ResponseEntity.ok(claimService.getClaimsByItem(itemId));
    }
}
