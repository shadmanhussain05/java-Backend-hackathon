package com.ziprun.dto;

import com.ziprun.enums.AgentStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateAgentStatusRequest {

    @NotNull
    private AgentStatus status;

	public AgentStatus getStatus() {
		// TODO Auto-generated method stub
		return null;
	}

}