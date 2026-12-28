package com.campusfind.dto;

import com.campusfind.entity.ItemCategory;
import com.campusfind.entity.ItemType;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ItemRequest {

    @NotNull(message = "Type is required")
    private ItemType type;

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 100, message = "Title must be between 3 and 100 characters")
    private String title;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    @NotNull(message = "Category is required")
    private ItemCategory category;

    @NotBlank(message = "Location is required")
    @Size(max = 200, message = "Location must not exceed 200 characters")
    private String location;

    @NotNull(message = "Date is required")
    private LocalDate dateLostOrFound;
}
