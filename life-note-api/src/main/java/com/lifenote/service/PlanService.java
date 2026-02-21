package com.lifenote.service;

import com.lifenote.entity.Plan;
import com.lifenote.entity.User;
import com.lifenote.repository.PlanRepository;
import com.lifenote.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PlanService {

    private final PlanRepository planRepository;
    private final UserRepository userRepository;

    public PlanService(PlanRepository planRepository, UserRepository userRepository) {
        this.planRepository = planRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<Plan> getAllPlans() {
        return planRepository.findByUserIdOrderByCreatedAtDesc(getCurrentUser().getId());
    }

    public Plan createPlan(Plan plan) {
        plan.setUser(getCurrentUser());
        return planRepository.save(plan);
    }

    public Plan updatePlan(String id, Plan planDetails) {
        Plan plan = planRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plan not found"));
        // Verify ownership
        if (!plan.getUser().getId().equals(getCurrentUser().getId())) {
             throw new RuntimeException("Not authorized");
        }
        
        plan.setTitle(planDetails.getTitle());
        plan.setDetails(planDetails.getDetails());
        plan.setDueDate(planDetails.getDueDate());
        plan.setPriority(planDetails.getPriority());
        plan.setStatus(planDetails.getStatus());
        
        return planRepository.save(plan);
    }

    public void deletePlan(String id) {
         Plan plan = planRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plan not found"));
         if (!plan.getUser().getId().equals(getCurrentUser().getId())) {
             throw new RuntimeException("Not authorized");
         }
        planRepository.delete(plan);
    }
}
