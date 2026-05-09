package com.mall.backend.repository;

import com.mall.backend.entity.Mall;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MallRepository extends JpaRepository<Mall, Long> {
    List<Mall> findByAdminId(Long adminId);
}
