package com.ziprun.service;

import com.ziprun.dto.ApiResponse;
import com.ziprun.entity.Agent;
import com.ziprun.enums.AgentStatus;
import com.ziprun.event.AgentOfflineEvent;
import com.ziprun.exception.ResourceNotFoundException;
import com.ziprun.repository.AgentRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class AgentService {

    private final AgentRepository repository = null;
    private final ApplicationEventPublisher publisher = null;

    public ApiResponse updateStatus(String id,
                                    AgentStatus status){

        Agent agent = repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Agent not found"));

        agent.setStatus(status);

        repository.save(agent);

        if(status == AgentStatus.OFFLINE){

            publisher.publishEvent(
                    new AgentOfflineEvent(this,id));

        }

        return new ApiResponse("Agent status updated");
    }

}