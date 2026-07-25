package com.ziprun.service;

import com.ziprun.entity.Agent;
import com.ziprun.entity.Order;
import com.ziprun.enums.OrderStatus;
import com.ziprun.enums.SuggestionStatus;
import com.ziprun.enums.TriggerReason;
import com.ziprun.event.AgentOfflineEvent;
import com.ziprun.repository.AgentRepository;
import com.ziprun.repository.OrderRepository;
import com.ziprun.repository.ReassignmentSuggestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class OfflineReplanningService {

    private final AgentRepository agentRepository;

    private final OrderRepository orderRepository;

    private final RoutingService routingService;

    private final ReassignmentSuggestionRepository suggestionRepository;

    @Async("routingExecutor")
    @Transactional
    @EventListener
    public void handleOffline(AgentOfflineEvent event){

        Agent agent =
                agentRepository.findById(
                        event.getAgentId())
                        .orElseThrow();

        List<Order> orders =
                orderRepository
                        .findByAssignedAgentAndStatus(
                                agent,
                                OrderStatus.ASSIGNED);

        for(Order order : orders){

            try{

                boolean exists =
                        suggestionRepository
                                .findByOrderAndStatusAndTriggerReason(
                                        order,
                                        SuggestionStatus.PENDING,
                                        TriggerReason.AGENT_OFFLINE)
                                .isPresent();

                if(exists){

                    log.info(
                            "Skipping duplicate suggestion {}",
                            order.getId());

                    continue;
                }

                routingService.suggest(
                        order.getId(),
                        TriggerReason.AGENT_OFFLINE);

            }catch(Exception ex){

                log.error(
                        "Failed to process order {}",
                        order.getId(),
                        ex);

            }

        }

    }

}