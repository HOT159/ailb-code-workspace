package com.ailb.dto;

public record CsrfTokenResponse(
        String token,
        String headerName
) {
}
