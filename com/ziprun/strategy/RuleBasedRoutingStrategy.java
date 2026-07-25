package com.ziprun.strategy;


import com.ziprun.dto.RoutingRecommendation;
import com.ziprun.entity.Agent;
import com.ziprun.entity.Order;
import com.ziprun.enums.TriggerReason;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;

@Component("RULE")
public class RuleBasedRoutingStrategy implements RoutingStrategy {

    @Override
    public RoutingRecommendation recommend(
            Order order,
            List<Agent> availableAgents,
            TriggerReason triggerReason) {

        if (availableAgents == null || availableAgents.isEmpty()) {
            throw new RuntimeException("No available agents found.");
        }

        // Select the available agent with the fewest active orders
        Agent recommendedAgent = availableAgents.stream()
                .min(Comparator.comparingInt(Agent::getActiveOrderCount))
                .orElseThrow(() -> new RuntimeException("No suitable agent found."));

        return RoutingRecommendation.builder()
                .recommendedAgentId(recommendedAgent.getId())
                .confidence(1.0)
                .reasoning("Rule-based routing selected the least-loaded available agent.")
                .build();
    }
}
