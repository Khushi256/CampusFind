package com.campusfind.repository;

import com.campusfind.entity.Claim;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClaimRepository extends MongoRepository<Claim, String> {

    List<Claim> findAllByOrderByCreatedAtDesc();

    List<Claim> findByClaimedByIdOrderByCreatedAtDesc(String userId);

    List<Claim> findByItemIdOrderByCreatedAtDesc(String itemId);

    boolean existsByItemIdAndClaimedById(String itemId, String userId);
}
