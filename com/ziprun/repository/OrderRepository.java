package com.ziprun.repository;

import com.ziprun.entity.Agent;
import com.ziprun.entity.Order;
import com.ziprun.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, String> {

    // Find orders by status
    List<Order> findByStatus(OrderStatus status);

    // Find all orders assigned to a specific agent
    List<Order> findByAssignedAgent(Agent agent);

    // Find orders by assigned agent and status
    List<Order> findByAssignedAgentAndStatus(Agent agent, OrderStatus status);

}
