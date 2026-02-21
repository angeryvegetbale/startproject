package com.lifenote.repository;

import com.lifenote.entity.Plan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PlanRepository extends JpaRepository<Plan, String> {
    List<Plan> findByUserIdOrderByCreatedAtDesc(String userId);
}
