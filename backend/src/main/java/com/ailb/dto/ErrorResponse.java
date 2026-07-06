package com.ailb.dto;

import java.time.Instant;
import java.util.List;

public record ErrorResponse(
        String code,
        String message,
        List<ErrorDetail> details,
        Instant timestamp
) {
    public static ErrorResponse of(String code, String message, List<ErrorDetail> details) {
        return new ErrorResponse(code, message, details, Instant.now());
    }
}
