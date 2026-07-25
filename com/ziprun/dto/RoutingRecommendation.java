package com.ziprun.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RoutingRecommendation {

    private String recommendedAgentId;
    private Double confidence;
    private String reasoning;
	public static Object builder() {
		// TODO Auto-generated method stub
		return null;
	}
}