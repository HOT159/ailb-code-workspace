package com.ailb.dto;

import java.time.Instant;

public record SystemStatusResponse(
        String service,
        String status,
        Instant timestamp
) {
}
