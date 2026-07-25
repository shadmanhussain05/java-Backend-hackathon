package com.ziprun.strategy;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class RoutingStrategyFactory {

    private final Map<String, RoutingStrategy> strategies;

    @Value("${routing.strategy:RULE}")
    private String activeStrategy;

    public RoutingStrategyFactory(Map<String, RoutingStrategy> strategies) {
        this.strategies = strategies;
    }

    public RoutingStrategy getStrategy() {

        RoutingStrategy strategy = strategies.get(activeStrategy);

        if (strategy == null) {
            throw new IllegalStateException(
                    "Unknown routing strategy: " + activeStrategy);
        }

        return strategy;
    }
}