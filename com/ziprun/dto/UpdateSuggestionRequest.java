package com.ziprun.dto;

import com.ziprun.enums.SuggestionStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateSuggestionRequest {

    @NotNull
    private SuggestionStatus status;

	public SuggestionStatus getStatus() {
		// TODO Auto-generated method stub
		return null;
	}

}