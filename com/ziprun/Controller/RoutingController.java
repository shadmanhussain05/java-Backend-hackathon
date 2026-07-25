package com.ziprun.Controller;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ziprun.entity.ReassignmentSuggestion;
import com.ziprun.enums.TriggerReason;
import com.ziprun.service.RoutingService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class RoutingController {

    private final RoutingService routingService = new RoutingService();

    @PostMapping("/{id}/suggest")
    public ReassignmentSuggestion suggest(
            @PathVariable String id){

        return routingService.suggest(
                id,
                TriggerReason.INITIAL);
    }

}
