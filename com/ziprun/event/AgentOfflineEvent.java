package com.ziprun.event;


import lombok.Getter;
import org.springframework.context.ApplicationEvent;

import com.ziprun.service.AgentService;

@Getter
public class AgentOfflineEvent extends ApplicationEvent {

    private final String agentId;

    public AgentOfflineEvent(Object source, String agentId) {
        super(source);
        this.agentId = agentId;
    }

	public String getAgentId() {
		// TODO Auto-generated method stub
		return null;
	}
}
