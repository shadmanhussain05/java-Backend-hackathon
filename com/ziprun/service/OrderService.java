package com.ziprun.service;

import com.ziprun.dto.CreateOrderRequest;
import com.ziprun.dto.OrderResponse;
import com.ziprun.entity.Agent;
import com.ziprun.entity.Order;
import com.ziprun.enums.OrderStatus;
import com.ziprun.exception.ResourceNotFoundException;
import com.ziprun.repository.AgentRepository;
import com.ziprun.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository = null;
    private final AgentRepository agentRepository = null;

    public OrderResponse createOrder(CreateOrderRequest request){

        Agent agent = agentRepository.findById(request.getAssignedAgentId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Agent not found"));

        Order order = Order.builder()
                .id(request.getId())
                .description(request.getDescription())
                .assignedAgent(agent)
                .status(OrderStatus.ASSIGNED)
                .build();

        orderRepository.save(order);

        agent.setActiveOrderCount(agent.getActiveOrderCount() + 1);
        agentRepository.save(agent);

        return map(order);
    }

    public List<OrderResponse> getOrders(OrderStatus status){

        List<Order> orders = (status == null)
                ? orderRepository.findAll()
                : orderRepository.findByStatus(status);

        return orders.stream()
                .map(this::map)
                .toList();
    }

    private OrderResponse map(Order order){
        return OrderResponse.builder()
                .id(order.getId())
                .description(order.getDescription())
                .assignedAgent(order.getAssignedAgent().getName())
                .status(order.getStatus())
                .createdAt(order.getCreatedAt())
                .build();
    }

}