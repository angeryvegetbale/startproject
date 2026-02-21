package com.lifenote.service;

import com.lifenote.entity.Expense;
import com.lifenote.entity.User;
import com.lifenote.repository.ExpenseRepository;
import com.lifenote.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public ExpenseService(ExpenseRepository expenseRepository, UserRepository userRepository) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<Expense> getAllExpenses() {
        return expenseRepository.findByUserIdOrderByRecordDateDesc(getCurrentUser().getId());
    }

    public Expense createExpense(Expense expense) {
        expense.setUser(getCurrentUser());
        return expenseRepository.save(expense);
    }

    public void deleteExpense(String id) {
        // In a real app, verify ownership
        expenseRepository.deleteById(id);
    }
}
