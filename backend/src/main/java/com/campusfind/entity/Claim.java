package com.campusfind.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "claims")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Claim {

    @Id
    private String id;

    // Denormalized item snapshot (MongoDB has no joins)
    private String itemId;
    private String itemTitle;
    private ItemType itemType;

    // Denormalized claimant snapshot
    private String claimedById;
    private String claimedByName;
    private String claimedByEmail;

    private String proofDescription;

    // Which kind of submission this is (ownership claim vs found response)
    private ClaimKind kind;

    // Found-response details (LOST items): where/how the finder found it
    private String foundInfo;

    // Proposed meetup to return the item
    private String meetupLocation;
    private String meetupTime;

    private ClaimStatus status;

    private LocalDateTime createdAt;
}
