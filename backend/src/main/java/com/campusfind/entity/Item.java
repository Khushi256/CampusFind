package com.campusfind.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Document(collection = "items")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Item {

    @Id
    private String id;

    private ItemType type;

    private String title;

    private String description;

    private ItemCategory category;

    private String location;

    private LocalDate dateLostOrFound;

    private String imageUrl;

    private ItemStatus status;

    // Denormalized reporter info (MongoDB has no joins)
    private String reportedById;
    private String reportedByName;
    private String reportedByEmail;

    // Handover tracking (set when an admin approves a claim)
    private String approvedClaimId;
    private LocalDateTime handoverConfirmedAt;


    private LocalDateTime createdAt;
}
