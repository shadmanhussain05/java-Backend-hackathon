package com.ziprun.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ApiResponse {

    public ApiResponse(String string) {
		// TODO Auto-generated constructor stub
	}

	private String message;

}