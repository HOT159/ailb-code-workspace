package com.ailb.cce;

import java.util.List;

public record CceOperationPlan(
        boolean dryRun,
        List<String> plannedResources
) {
}
