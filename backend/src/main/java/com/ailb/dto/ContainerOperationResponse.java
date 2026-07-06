package com.ailb.dto;

import java.time.Instant;
import java.util.List;

public record ContainerOperationResponse(
        String operationId,
        String status,
        String message,
        boolean dryRun,
        List<String> plannedResources,
        Instant acceptedAt
) {
}
