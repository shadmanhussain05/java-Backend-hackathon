package com.ziprun.repository;

import com.ziprun.entity.Order;
import com.ziprun.entity.ReassignmentSuggestion;
import com.ziprun.enums.SuggestionStatus;
import com.ziprun.enums.TriggerReason;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReassignmentSuggestionRepository
        extends JpaRepository<ReassignmentSuggestion, Long> {

    // Find all pending suggestions
    List<ReassignmentSuggestion> findByStatus(SuggestionStatus status);

    // Check duplicate pending suggestion
    Optional<ReassignmentSuggestion>
    findByOrderAndStatusAndTriggerReason(
            Order order,
            SuggestionStatus status,
            TriggerReason triggerReason);
    

}
