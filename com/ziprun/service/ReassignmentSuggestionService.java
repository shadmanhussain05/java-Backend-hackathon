package com.ziprun.service;

import com.ziprun.dto.ApiResponse;
import com.ziprun.entity.ReassignmentSuggestion;
import com.ziprun.enums.SuggestionStatus;
import com.ziprun.exception.ResourceNotFoundException;
import com.ziprun.repository.ReassignmentSuggestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReassignmentSuggestionService {

    private final ReassignmentSuggestionRepository repository = null;

    public ApiResponse updateSuggestion(Long id,
                                        SuggestionStatus status){

        ReassignmentSuggestion suggestion =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException("Suggestion not found"));

        suggestion.setStatus(status);

        repository.save(suggestion);

        return new ApiResponse("Suggestion updated");
    }

}