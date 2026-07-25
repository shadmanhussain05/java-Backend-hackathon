package com.ziprun.Controller;

import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ziprun.dto.ApiResponse;
import com.ziprun.dto.UpdateSuggestionRequest;
import com.ziprun.service.ReassignmentSuggestionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/suggestions")
@RequiredArgsConstructor
public class ReassignmentSuggestionController {

    private final ReassignmentSuggestionService service = new ReassignmentSuggestionService();

    @PatchMapping("/{id}")
    public ApiResponse updateSuggestion(
            @PathVariable Long id,
            @RequestBody UpdateSuggestionRequest request){

        return service.updateSuggestion(
                id,
                request.getStatus());
    }
}
