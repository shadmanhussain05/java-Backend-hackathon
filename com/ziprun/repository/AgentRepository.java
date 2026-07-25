package com.ziprun.repository;


import com.ziprun.entity.Agent;
import com.ziprun.enums.AgentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AgentRepository extends JpaRepository<Agent, String> {

    List<Agent> findByStatus(AgentStatus status);

    List<Agent> findByStatusOrderByActiveOrderCountAsc(AgentStatus status);
}