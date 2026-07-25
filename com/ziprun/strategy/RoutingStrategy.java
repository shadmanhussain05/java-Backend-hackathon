package com.ziprun.strategy;

import com.ziprun.dto.RoutingRecommendation;
import com.ziprun.entity.Agent;
import com.ziprun.entity.Order;
import com.ziprun.enums.TriggerReason;

import java.util.List;

public interface RoutingStrategy {

    RoutingRecommendation recommend(
            Order order,
            List<Agent> availableAgents,
            TriggerReason triggerReason);

}