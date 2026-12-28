package com.campusfind.dto;

import com.campusfind.entity.ClaimStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class ClaimResponse {
    private String id;
    private String itemId;
    private String itemTitle;
    private String itemType;
    private String claimedById;
    private String claimedByName;
    private String claimedByEmail;
    private String reportedByEmail;
    private String proofDescription;
    private String kind;
    private String foundInfo;
    private String meetupLocation;
    private String meetupTime;
    private ClaimStatus status;
    private LocalDateTime createdAt;
}
