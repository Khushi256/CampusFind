package com.campusfind.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ClaimRequest {

    @NotBlank(message = "Item ID is required")
    private String itemId;

    // For FOUND items: proof of ownership.
    // For LOST items: description of where/how the submitter found the item.
    @NotBlank(message = "Please describe the details")
    @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
    private String proofDescription;

    // Optional extra context (both kinds): e.g. exact spot/timing of the find
    private String foundInfo;

    // Required for found responses on LOST items: where and when the finder can meet to return the item
    private String meetupLocation;
    private String meetupTime;
}
