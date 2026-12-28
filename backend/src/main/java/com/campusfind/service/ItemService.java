package com.campusfind.service;

import com.campusfind.dto.ItemRequest;
import com.campusfind.dto.ItemResponse;
import com.campusfind.entity.*;
import com.campusfind.exception.BadRequestException;
import com.campusfind.exception.ResourceNotFoundException;
import com.campusfind.repository.ClaimRepository;
import com.campusfind.repository.ItemRepository;
import com.campusfind.repository.UserRepository;
import com.campusfind.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final ClaimRepository claimRepository;
    private final MongoTemplate mongoTemplate;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public ItemResponse createItem(ItemRequest request, String userId, MultipartFile image) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Item item = Item.builder()
                .type(request.getType())
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .location(request.getLocation())
                .dateLostOrFound(request.getDateLostOrFound())
                .status(ItemStatus.OPEN)
                .reportedById(user.getId())
                .reportedByName(user.getName())
                .reportedByEmail(user.getEmail())
                .createdAt(LocalDateTime.now())
                .build();

        if (image != null && !image.isEmpty()) {
            item.setImageUrl(saveImage(image));
        }

        item = itemRepository.save(item);
        return toItemResponse(item);
    }

    public List<ItemResponse> getAllItems() {
        return itemRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toItemResponse)
                .toList();
    }

    public ItemResponse getItemById(String id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + id));
        return toItemResponse(item);
    }

    public List<ItemResponse> getItemsByUser(String userId) {
        return itemRepository.findByReportedByIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toItemResponse)
                .toList();
    }

    public List<ItemResponse> searchItems(ItemType type, ItemCategory category, String location,
                                          ItemStatus status, String keyword) {

        List<Criteria> parts = new ArrayList<>();

        if (type != null) {
            parts.add(Criteria.where("type").is(type.name()));
        }
        if (category != null) {
            parts.add(Criteria.where("category").is(category.name()));
        }
        if (location != null && !location.isBlank()) {
            parts.add(Criteria.where("location").regex(Pattern.quote(location), "i"));
        }
        if (status != null) {
            parts.add(Criteria.where("status").is(status.name()));
        }
        if (keyword != null && !keyword.isBlank()) {
            Pattern pattern = Pattern.compile(Pattern.quote(keyword), Pattern.CASE_INSENSITIVE);
            parts.add(new Criteria().orOperator(
                    Criteria.where("title").regex(pattern),
                    Criteria.where("description").regex(pattern)
            ));
        }

        Query query = new Query();
        if (!parts.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(parts.toArray(new Criteria[0])));
        }
        query.with(Sort.by(Sort.Direction.DESC, "createdAt"));

        return mongoTemplate.find(query, Item.class).stream()
                .map(this::toItemResponse)
                .toList();
    }

    public ItemResponse updateItemStatus(String itemId, ItemStatus status) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));
        item.setStatus(status);
        item = itemRepository.save(item);
        return toItemResponse(item);
    }

    /**
     * Confirms that the physical handover of the item took place.
     * Only the reporter of the item or an admin can confirm, and only
     * after a claim has been approved (item is RESOLVED with an approved claim).
     */
    public ItemResponse confirmHandover(String itemId, String userId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));

        boolean isReporter = userId != null && userId.equals(item.getReportedById());
        boolean isAdmin = SecurityUtils.isCurrentUserAdmin();
        if (!isReporter && !isAdmin) {
            throw new BadRequestException("Only the reporter of this item or an admin can confirm the handover");
        }

        if (item.getStatus() != ItemStatus.RESOLVED || item.getApprovedClaimId() == null) {
            throw new BadRequestException("A claim must be approved before the handover can be confirmed");
        }

        if (item.getHandoverConfirmedAt() != null) {
            throw new BadRequestException("The handover has already been confirmed for this item");
        }

        item.setHandoverConfirmedAt(LocalDateTime.now());
        item = itemRepository.save(item);
        return toItemResponse(item);
    }

    private String saveImage(MultipartFile file) {
        try {
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String originalFilename = file.getOriginalFilename();
            String extension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String filename = UUID.randomUUID() + extension;

            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath);

            return "/uploads/" + filename;
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload image", e);
        }
    }

    private ItemResponse toItemResponse(Item item) {
        // Contact emails are only exposed to viewers allowed to see them:
        // the reporter of the item or an admin. Anonymous/other users get nulls.
        String viewerId = SecurityUtils.getCurrentUserIdOrNull();
        boolean contactAllowed = viewerId != null
                && (viewerId.equals(item.getReportedById()) || SecurityUtils.isCurrentUserAdmin());

        String claimantEmail = null;
        if (contactAllowed && item.getApprovedClaimId() != null) {
            claimantEmail = claimRepository.findById(item.getApprovedClaimId())
                    .map(Claim::getClaimedByEmail)
                    .orElse(null);
        }

        return ItemResponse.builder()
                .id(item.getId())
                .type(item.getType())
                .title(item.getTitle())
                .description(item.getDescription())
                .category(item.getCategory())
                .location(item.getLocation())
                .dateLostOrFound(item.getDateLostOrFound())
                .imageUrl(item.getImageUrl())
                .status(item.getStatus())
                .reportedById(item.getReportedById())
                .reportedByName(item.getReportedByName())
                .reportedByEmail(contactAllowed ? item.getReportedByEmail() : null)
                .claimantEmail(claimantEmail)
                .handoverConfirmedAt(item.getHandoverConfirmedAt())
                .createdAt(item.getCreatedAt())
                .build();
    }
}
