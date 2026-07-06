package com.ailb.dto;

import java.time.Instant;
import java.util.List;

public record PlatformOverviewResponse(
        CurrentUserResponse currentUser,
        PlatformMetricsResponse metrics,
        List<WorkspaceSummaryResponse> workspaces,
        List<ResourceSpecResponse> resourceSpecs,
        List<ImageSummaryResponse> images,
        List<ContainerInstanceResponse> containers,
        List<NodePoolResponse> nodePools,
        List<AuditLogResponse> auditLogs
) {
    public record CurrentUserResponse(
            String id,
            String displayName,
            List<String> globalRoles,
            List<WorkspaceRoleResponse> workspaceRoles
    ) {
    }

    public record WorkspaceRoleResponse(
            String workspaceId,
            String role
    ) {
    }

    public record PlatformMetricsResponse(
            int totalWorkspaces,
            int runningContainers,
            int availableImages,
            int gpuNodePools,
            double cpuAllocatedCores,
            double gpuAllocatedCards,
            int auditEventsToday
    ) {
    }

    public record WorkspaceSummaryResponse(
            String id,
            String name,
            String description,
            String ownerName,
            String namespace,
            String status,
            String currentUserRole,
            WorkspaceQuotaResponse quota,
            WorkspaceUsageResponse usage
    ) {
    }

    public record WorkspaceQuotaResponse(
            double cpuCores,
            double memoryGb,
            double gpuCards,
            double storageGb,
            int maxContainers
    ) {
    }

    public record WorkspaceUsageResponse(
            double cpuCores,
            double memoryGb,
            double gpuCards,
            double storageGb,
            int runningContainers
    ) {
    }

    public record ResourceSpecResponse(
            String id,
            String name,
            double cpuCores,
            double memoryGb,
            double gpuCards,
            String scenario,
            boolean enabled
    ) {
    }

    public record ImageSummaryResponse(
            String id,
            String name,
            String version,
            String type,
            String registry,
            String framework,
            String cudaVersion,
            List<String> visibleWorkspaceIds,
            boolean securityScanned
    ) {
    }

    public record ContainerInstanceResponse(
            String id,
            String name,
            String workspaceId,
            String ownerId,
            String imageId,
            String resourceSpecId,
            String status,
            String ideUrl,
            Instant updatedAt
    ) {
    }

    public record NodePoolResponse(
            String id,
            String name,
            String clusterName,
            String resourceType,
            int totalNodes,
            int readyNodes,
            double allocatableGpuCards
    ) {
    }

    public record AuditLogResponse(
            String id,
            String actorName,
            String action,
            String targetType,
            String targetName,
            String result,
            Instant occurredAt
    ) {
    }
}
