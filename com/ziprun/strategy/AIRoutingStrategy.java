package com.ziprun.strategy;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ziprun.ai.AIResponse;
import com.ziprun.ai.LLMGateway;
import com.ziprun.ai.PromptBuilder;
import com.ziprun.dto.RoutingRecommendation;
import com.ziprun.entity.Agent;
import com.ziprun.entity.Order;
import com.ziprun.enums.TriggerReason;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component("AI")
@RequiredArgsConstructor
public class AIRoutingStrategy implements RoutingStrategy {

    private final LLMGateway llmGateway = new LLMGateway();
    private final PromptBuilder promptBuilder = new PromptBuilder();
    private final RuleBasedRoutingStrategy fallbackStrategy = new RuleBasedRoutingStrategy();

    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    public RoutingRecommendation recommend(
            Order order,
            List<Agent> agents,
            TriggerReason triggerReason){

        try{

            String prompt =
                    promptBuilder.buildPrompt(
                            order,
                            agents,
                            triggerReason);

            String response =
                    llmGateway.callLLM(prompt);

            AIResponse ai =
                    mapper.readValue(response,
                            AIResponse.class);

            boolean valid =
                    agents.stream()
                            .anyMatch(a ->
                                    a.getId().equals(
                                            ai.getRecommendedAgentId()));

            if(!valid){

                throw new RuntimeException(
                        "Invalid Agent returned by AI");

            }

            return RoutingRecommendation.builder()
                    .recommendedAgentId(
                            ai.getRecommendedAgentId())
                    .confidence(ai.getConfidence())
                    .reasoning(ai.getReasoning())
                    .build();

        }catch(Exception ex){

            System.out.println(
                    "AI Failed : " + ex.getMessage());

            return fallbackStrategy.recommend(
                    order,
                    agents,
                    triggerReason);

        }

    }

}