package com.ziprun.Controller;

import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ziprun.dto.ApiResponse;
import com.ziprun.dto.UpdateAgentStatusRequest;
import com.ziprun.service.AgentService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/agents")
@RequiredArgsConstructor
public class AgentController {

    private final AgentService service = new AgentService();

    @PatchMapping("/{id}/status")
    public ApiResponse updateStatus(
            @PathVariable String id,
            @RequestBody UpdateAgentStatusRequest request){

        return service.updateStatus(id,
                request.getStatus());
    }
}
