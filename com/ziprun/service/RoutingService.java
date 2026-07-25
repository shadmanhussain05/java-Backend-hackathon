package com.ziprun.service;

import com.ziprun.dto.RoutingRecommendation;
import com.ziprun.entity.Agent;
import com.ziprun.entity.Order;
import com.ziprun.entity.ReassignmentSuggestion;
import com.ziprun.enums.AgentStatus;
import com.ziprun.enums.SuggestionStatus;
import com.ziprun.enums.TriggerReason;
import com.ziprun.exception.ResourceNotFoundException;
import com.ziprun.repository.AgentRepository;
import com.ziprun.repository.OrderRepository;
import com.ziprun.repository.ReassignmentSuggestionRepository;
import com.ziprun.strategy.RoutingStrategyFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoutingService {

    private final OrderRepository orderRepository;
    private final AgentRepository agentRepository;
    private final ReassignmentSuggestionRepository suggestionRepository;
    private final RoutingStrategyFactory strategyFactory;

    public ReassignmentSuggestion suggest(String orderId,
                                          TriggerReason triggerReason) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        List<Agent> availableAgents =
                agentRepository.findByStatusOrderByActiveOrderCountAsc(
                        AgentStatus.AVAILABLE);

        RoutingRecommendation recommendation =
                strategyFactory.getStrategy()
                        .recommend(order,
                                availableAgents,
                                triggerReason);

        Agent recommended =
                agentRepository.findById(
                        recommendation.getRecommendedAgentId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException("Agent not found"));

        ReassignmentSuggestion suggestion =
                ReassignmentSuggestion.builder()
                        .order(order)
                        .currentAgent(order.getAssignedAgent())
                        .recommendedAgent(recommended)
                        .confidenceScore(recommendation.getConfidence())
                        .reasoning(recommendation.getReasoning())
                        .status(SuggestionStatus.PENDING)
                        .triggerReason(triggerReason)
                        .build();

        return suggestionRepository.save(suggestion);
    }

}