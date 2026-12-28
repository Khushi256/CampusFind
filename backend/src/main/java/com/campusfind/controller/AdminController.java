package com.campusfind.controller;

import com.campusfind.dto.ClaimResponse;
import com.campusfind.dto.ItemResponse;
import com.campusfind.entity.ItemStatus;
import com.campusfind.service.ClaimService;
import com.campusfind.service.ItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final ClaimService claimService;
    private final ItemService itemService;

    @GetMapping("/claims")
    public ResponseEntity<List<ClaimResponse>> getAllClaims() {
        return ResponseEntity.ok(claimService.getAllClaims());
    }

    @PutMapping("/claims/{claimId}/approve")
    public ResponseEntity<ClaimResponse> approveClaim(@PathVariable String claimId) {
        return ResponseEntity.ok(claimService.approveClaim(claimId));
    }

    @PutMapping("/claims/{claimId}/reject")
    public ResponseEntity<ClaimResponse> rejectClaim(@PathVariable String claimId) {
        return ResponseEntity.ok(claimService.rejectClaim(claimId));
    }

    @PutMapping("/items/{itemId}/status")
    public ResponseEntity<ItemResponse> updateItemStatus(
            @PathVariable String itemId,
            @RequestParam ItemStatus status
    ) {
        return ResponseEntity.ok(itemService.updateItemStatus(itemId, status));
    }
}
