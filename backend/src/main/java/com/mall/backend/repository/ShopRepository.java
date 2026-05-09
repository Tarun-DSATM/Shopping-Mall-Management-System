package com.mall.backend.repository;

import com.mall.backend.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ShopRepository extends JpaRepository<Shop, Long> {
    List<Shop> findByMallId(Long mallId);
    List<Shop> findByOwnerId(Long ownerId);
}
