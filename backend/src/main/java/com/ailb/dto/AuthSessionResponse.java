package com.ailb.dto;

import java.time.Instant;
import java.util.List;

public record AuthSessionResponse(
        String userId,
        String displayName,
        List<String> globalRoles,
        Instant expiresAt
) {
}
