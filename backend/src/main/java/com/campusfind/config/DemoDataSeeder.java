package com.campusfind.config;

import com.campusfind.entity.*;
import com.campusfind.repository.ClaimRepository;
import com.campusfind.repository.ItemRepository;
import com.campusfind.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static com.campusfind.entity.ItemCategory.*;

/**
 * Seeds demo data (users, items, claims in various states) so the portal can be
 * demonstrated end-to-end immediately after startup. Runs only when the items
 * collection is empty, so real user data is never overwritten.
 *
 * Demo accounts (password: demo123):
 *   riya@campus.edu, arjun@campus.edu, neha@campus.edu  (STUDENT)
 *   admin@campus.edu / admin123                          (ADMIN)
 */
@Slf4j
@Component
@Order(20)
@RequiredArgsConstructor
public class DemoDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final ClaimRepository claimRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (itemRepository.count() > 0) {
            return;
        }

        User riya = user("Riya Sharma", "riya@campus.edu");
        User arjun = user("Arjun Mehta", "arjun@campus.edu");
        User neha = user("Neha Verma", "neha@campus.edu");

        LocalDateTime now = LocalDateTime.now();

        // ---- Scenario B: I found someone's item; owner has already claimed it (PENDING) ----
        Item foundPhone = item(ItemType.FOUND, "Black iPhone 13 in a blue case", PHONE,
                "Cafeteria, table near the juice counter", 3,
                "Found during lunch cleanup. Screen is intact, switched off. Kept with the cafeteria staff desk.",
                riya, now.minusDays(3));

        // PENDING claim by the owner -> shows admin dashboard approve/reject actions
        claim(foundPhone, neha, ClaimStatus.PENDING,
                "The lock screen wallpaper is a photo of my dog Bruno and the case has a small crack near the camera cutout. IMEI available on request.",
                now.minusDays(2));
        foundPhone.setStatus(ItemStatus.CLAIMED);
        itemRepository.save(foundPhone);

        // ---- Scenario B: found wallet with a pending claim from its owner ----
        Item foundWallet = item(ItemType.FOUND, "Brown leather wallet", WALLET,
                "Library entrance, near the return counter", 5,
                "Handed to me at the library gate. Contains cards but no cash visible from outside.",
                arjun, now.minusDays(5));

        claim(foundWallet, riya, ClaimStatus.PENDING,
                "My student ID and a metro card with my name printed on it are inside, plus a family photo tucked in the card slot.",
                now.minusDays(4));
        foundWallet.setStatus(ItemStatus.CLAIMED);
        itemRepository.save(foundWallet);

        // ---- Completed lifecycle: approved claim + handover confirmed ----
        Item foundKeys = item(ItemType.FOUND, "Car keys with a red Toyota keychain", KEYS,
                "Parking Lot B, near the exit ramp", 7,
                "Found lying on the tarmac. Kept safely with me; happy to return after verification.",
                riya, now.minusDays(7));

        Claim approvedClaim = claim(foundKeys, arjun, ClaimStatus.APPROVED,
                "The keychain has an L-shaped scratch and the trunk remote's battery was replaced last month by the campus mechanic.",
                now.minusDays(5));
        foundKeys.setStatus(ItemStatus.RESOLVED);
        foundKeys.setApprovedClaimId(approvedClaim.getId());
        foundKeys.setHandoverConfirmedAt(now.minusDays(1));
        itemRepository.save(foundKeys);

        // ---- Open lost reports (Scenario A: waiting for a finder to post a match) ----
        item(ItemType.LOST, "Engineering Mechanics textbook (blue cover)", BOOKS,
                "Hostel Block C reading room", 2,
                "Semester 3 course book with my name written on the first page. Left it on the table near the window.",
                arjun, now.minusDays(2));

        item(ItemType.LOST, "Student ID card", ID_CARD,
                "Bus stop outside the main gate", 1,
                "Dropped it somewhere between the hostel and the bus stop. Name printed on the front.",
                neha, now.minusDays(1));

        Item backpack = item(ItemType.LOST, "Blue Nike backpack", BAG,
                "Gym changing room locker 12", 6,
                "Contains lab records and a water bottle. The left strap has a stitched repair.",
                arjun, now.minusDays(6));

        // LOST item with a finder response (meetup proposed) pending admin approval
        Claim backpackResponse = claimRepository.save(Claim.builder()
                .itemId(backpack.getId())
                .itemTitle(backpack.getTitle())
                .itemType(backpack.getType())
                .claimedById(riya.getId())
                .claimedByName(riya.getName())
                .claimedByEmail(riya.getEmail())
                .proofDescription("I think I saw this bag in the gym's unclaimed-items basket behind the reception.")
                .kind(ClaimKind.FOUND_RESPONSE)
                .foundInfo("Gym unclaimed-items basket, behind the reception counter.")
                .meetupLocation("Gym reception desk")
                .meetupTime("Weekdays 4:00-5:00 PM")
                .status(ClaimStatus.PENDING)
                .createdAt(now.minusDays(1))
                .build());
        backpack.setStatus(ItemStatus.CLAIMED);
        itemRepository.save(backpack);

        // ---- Open found reports (waiting for the owner to claim) ----
        item(ItemType.FOUND, "White AirPods Pro case", EARPHONES,
                "Auditorium, row F", 4,
                "Found under a seat after the cultural fest rehearsal. One earbud missing? Hard to tell without opening.",
                riya, now.minusDays(4));

        item(ItemType.FOUND, "Casio wrist watch (silver strap)", OTHER,
                "Computer Lab 2", 8,
                "Found on the keyboard shelf. Analog dial, stopped at 4:10. With the lab assistant.",
                riya, now.minusDays(8));

        log.info("Demo data seeded: 3 students, 8 items, 4 claims (2 ownership claims PENDING, 1 found response PENDING, 1 APPROVED with handover confirmed). Demo password: demo123");
    }

    private User user(String name, String email) {
        return userRepository.findByEmail(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .name(name)
                        .email(email)
                        .password(passwordEncoder.encode("demo123"))
                        .role(Role.STUDENT)
                        .createdAt(LocalDateTime.now().minusDays(30))
                        .build()));
    }

    private Item item(ItemType type, String title, ItemCategory category, String location,
                      int daysAgo, String description, User reporter, LocalDateTime createdAt) {
        return itemRepository.save(Item.builder()
                .type(type)
                .title(title)
                .description(description)
                .category(category)
                .location(location)
                .dateLostOrFound(LocalDate.now().minusDays(daysAgo))
                .status(ItemStatus.OPEN)
                .reportedById(reporter.getId())
                .reportedByName(reporter.getName())
                .reportedByEmail(reporter.getEmail())
                .createdAt(createdAt)
                .build());
    }

    private Claim claim(Item item, User claimant, ClaimStatus status, String proof, LocalDateTime createdAt) {
        return claimRepository.save(Claim.builder()
                .itemId(item.getId())
                .itemTitle(item.getTitle())
                .itemType(item.getType())
                .claimedById(claimant.getId())
                .claimedByName(claimant.getName())
                .claimedByEmail(claimant.getEmail())
                .proofDescription(proof)
                .status(status)
                .createdAt(createdAt)
                .build());
    }
}
