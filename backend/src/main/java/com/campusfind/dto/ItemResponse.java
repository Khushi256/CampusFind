package com.campusfind.dto;

import com.campusfind.entity.ItemCategory;
import com.campusfind.entity.ItemStatus;
import com.campusfind.entity.ItemType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class ItemResponse {
    private String id;
    private ItemType type;
    private String title;
    private String description;
    private ItemCategory category;
    private String location;
    private LocalDate dateLostOrFound;
    private String imageUrl;
    private ItemStatus status;
    private String reportedById;
    private String reportedByName;
    private String reportedByEmail;
    private String claimantEmail;
    private LocalDateTime handoverConfirmedAt;
    private LocalDateTime createdAt;
}
