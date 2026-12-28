package com.campusfind.repository;

import com.campusfind.entity.Item;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ItemRepository extends MongoRepository<Item, String> {

    List<Item> findAllByOrderByCreatedAtDesc();

    List<Item> findByReportedByIdOrderByCreatedAtDesc(String userId);
}
