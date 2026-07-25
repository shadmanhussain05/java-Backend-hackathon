package com.ziprun.dto;

import com.ziprun.enums.OrderStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class OrderResponse {

    private String id;
    private String description;
    private String assignedAgent;
    private OrderStatus status;
    private LocalDateTime createdAt;
	public static Object builder() {
		// TODO Auto-generated method stub
		return null;
	}

}