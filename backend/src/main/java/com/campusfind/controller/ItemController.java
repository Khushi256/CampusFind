package com.campusfind.controller;

import com.campusfind.dto.ItemRequest;
import com.campusfind.dto.ItemResponse;
import com.campusfind.entity.ItemCategory;
import com.campusfind.entity.ItemStatus;
import com.campusfind.entity.ItemType;
import com.campusfind.security.SecurityUtils;
import com.campusfind.service.ItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;

    @GetMapping
    public ResponseEntity<List<ItemResponse>> getAllItems() {
        return ResponseEntity.ok(itemService.getAllItems());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ItemResponse> getItemById(@PathVariable String id) {
        return ResponseEntity.ok(itemService.getItemById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<ItemResponse>> searchItems(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) ItemType type,
            @RequestParam(required = false) ItemCategory category,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) ItemStatus status
    ) {
        return ResponseEntity.ok(itemService.searchItems(type, category, location, status, keyword));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ItemResponse>> getMyItems() {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(itemService.getItemsByUser(userId));
    }

    @PutMapping("/{id}/handover")
    public ResponseEntity<ItemResponse> confirmHandover(@PathVariable String id) {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(itemService.confirmHandover(id, userId));
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<ItemResponse> createItem(
            @Valid @ModelAttribute ItemRequest request,
            @RequestParam(value = "image", required = false) MultipartFile image
    ) {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(itemService.createItem(request, userId, image));
    }
}
