package com.campusfind.service;

import com.campusfind.dto.ClaimRequest;
import com.campusfind.dto.ClaimResponse;
import com.campusfind.entity.*;
import com.campusfind.exception.BadRequestException;
import com.campusfind.exception.ResourceNotFoundException;
import com.campusfind.repository.ClaimRepository;
import com.campusfind.repository.ItemRepository;
import com.campusfind.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final ItemRepository itemRepository;
    private final UserRepository userRepository;

    public ClaimResponse createClaim(ClaimRequest request, String userId) {
        Item item = itemRepository.findById(request.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + request.getItemId()));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (item.getReportedById() != null && item.getReportedById().equals(userId)) {
            throw new BadRequestException("You cannot submit a response for your own reported item");
        }

        if (claimRepository.existsByItemIdAndClaimedById(item.getId(), userId)) {
            throw new BadRequestException("You have already submitted a response for this item");
        }

        if (item.getStatus() == ItemStatus.RESOLVED) {
            throw new BadRequestException("This item is already resolved");
        }

        // FOUND item -> only an ownership claim by the real owner makes sense.
        // LOST item  -> the reporter IS the owner; a submission is a finder saying
        //               "I found it", with a meetup place/time to return it.
        ClaimKind kind;
        if (item.getType() == ItemType.FOUND) {
            kind = ClaimKind.OWNERSHIP;
        } else {
            kind = ClaimKind.FOUND_RESPONSE;
            if (request.getMeetupLocation() == null || request.getMeetupLocation().isBlank()
                    || request.getMeetupTime() == null || request.getMeetupTime().isBlank()) {
                throw new BadRequestException(
                        "Since this is a LOST item, please say where you found it and propose a meetup place and time to return it");
            }
        }

        Claim claim = Claim.builder()
                .itemId(item.getId())
                .itemTitle(item.getTitle())
                .itemType(item.getType())
                .claimedById(user.getId())
                .claimedByName(user.getName())
                .claimedByEmail(user.getEmail())
                .proofDescription(request.getProofDescription())
                .kind(kind)
                .foundInfo(request.getFoundInfo())
                .meetupLocation(request.getMeetupLocation())
                .meetupTime(request.getMeetupTime())
                .status(ClaimStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        claim = claimRepository.save(claim);

        // Update item status to CLAIMED
        item.setStatus(ItemStatus.CLAIMED);
        itemRepository.save(item);

        return toClaimResponse(claim);
    }

    public List<ClaimResponse> getAllClaims() {
        return claimRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toClaimResponse)
                .toList();
    }

    public List<ClaimResponse> getClaimsByUser(String userId) {
        return claimRepository.findByClaimedByIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toClaimResponse)
                .toList();
    }

    public List<ClaimResponse> getClaimsByItem(String itemId) {
        return claimRepository.findByItemIdOrderByCreatedAtDesc(itemId).stream()
                .map(this::toClaimResponse)
                .toList();
    }

    public ClaimResponse approveClaim(String claimId) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with id: " + claimId));

        // Reject all other claims for the same item
        List<Claim> otherClaims = claimRepository.findByItemIdOrderByCreatedAtDesc(claim.getItemId());
        for (Claim c : otherClaims) {
            if (!c.getId().equals(claimId)) {
                c.setStatus(ClaimStatus.REJECTED);
                claimRepository.save(c);
            }
        }

        claim.setStatus(ClaimStatus.APPROVED);
        claim = claimRepository.save(claim);

        // Mark item as RESOLVED and link the approved claim (used for handover)
        final Claim approvedClaim = claim;
        itemRepository.findById(approvedClaim.getItemId()).ifPresent(item -> {
            item.setStatus(ItemStatus.RESOLVED);
            item.setApprovedClaimId(approvedClaim.getId());
            itemRepository.save(item);
        });

        return toClaimResponse(claim);
    }

    public ClaimResponse rejectClaim(String claimId) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with id: " + claimId));

        claim.setStatus(ClaimStatus.REJECTED);
        claim = claimRepository.save(claim);

        // If no more PENDING claims, revert item to OPEN (unless already resolved)
        List<Claim> remainingClaims = claimRepository.findByItemIdOrderByCreatedAtDesc(claim.getItemId());
        boolean hasPending = remainingClaims.stream()
                .anyMatch(c -> c.getStatus() == ClaimStatus.PENDING);

        itemRepository.findById(claim.getItemId()).ifPresent(item -> {
            if (!hasPending && item.getStatus() != ItemStatus.RESOLVED) {
                item.setStatus(ItemStatus.OPEN);
                itemRepository.save(item);
            }
        });

        return toClaimResponse(claim);
    }

    private ClaimResponse toClaimResponse(Claim claim) {
        // Contact email of the item's reporter, so the claimant can arrange
        // the handover once the claim is approved. Only returned to
        // authenticated users (their own claims / admins), never publicly.
        String reportedByEmail = itemRepository.findById(claim.getItemId())
                .map(Item::getReportedByEmail)
                .orElse(null);

        return ClaimResponse.builder()
                .id(claim.getId())
                .itemId(claim.getItemId())
                .itemTitle(claim.getItemTitle())
                .itemType(claim.getItemType() != null ? claim.getItemType().name() : null)
                .claimedById(claim.getClaimedById())
                .claimedByName(claim.getClaimedByName())
                .claimedByEmail(claim.getClaimedByEmail())
                .reportedByEmail(reportedByEmail)
                .proofDescription(claim.getProofDescription())
                .kind(claim.getKind() != null ? claim.getKind().name() : ClaimKind.OWNERSHIP.name())
                .foundInfo(claim.getFoundInfo())
                .meetupLocation(claim.getMeetupLocation())
                .meetupTime(claim.getMeetupTime())
                .status(claim.getStatus())
                .createdAt(claim.getCreatedAt())
                .build();
    }
}
