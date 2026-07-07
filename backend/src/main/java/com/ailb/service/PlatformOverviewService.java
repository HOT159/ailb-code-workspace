package com.ailb.service;

import com.ailb.cce.CceAdapter;
import com.ailb.cce.CceOperationPlan;
import com.ailb.dto.ContainerOperationResponse;
import com.ailb.dto.CreateContainerRequest;
import com.ailb.dto.PlatformOverviewResponse;
import com.ailb.dto.PlatformOverviewResponse.AuditLogResponse;
import com.ailb.dto.PlatformOverviewResponse.ContainerInstanceResponse;
import com.ailb.dto.PlatformOverviewResponse.CurrentUserResponse;
import com.ailb.dto.PlatformOverviewResponse.ImageSummaryResponse;
import com.ailb.dto.PlatformOverviewResponse.NodePoolResponse;
import com.ailb.dto.PlatformOverviewResponse.PlatformMetricsResponse;
import com.ailb.dto.PlatformOverviewResponse.ResourceSpecResponse;
import com.ailb.dto.PlatformOverviewResponse.WorkspaceQuotaResponse;
import com.ailb.dto.PlatformOverviewResponse.WorkspaceRoleResponse;
import com.ailb.dto.PlatformOverviewResponse.WorkspaceSummaryResponse;
import com.ailb.dto.PlatformOverviewResponse.WorkspaceUsageResponse;
import java.time.Clock;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PlatformOverviewService {

    private final Clock clock;
    private final CceAdapter cceAdapter;

    public PlatformOverviewService(Clock clock, CceAdapter cceAdapter) {
        this.clock = clock;
        this.cceAdapter = cceAdapter;
    }

    public PlatformOverviewResponse getOverview() {
        CurrentUserResponse currentUser = currentUser();
        boolean platformAdmin = currentUser.globalRoles().contains("PlatformAdmin");
        Set<String> visibleWorkspaceIds = currentUser.workspaceRoles().stream()
                .map(WorkspaceRoleResponse::workspaceId)
                .collect(java.util.stream.Collectors.toCollection(HashSet::new));
        List<WorkspaceSummaryResponse> workspaces = workspaces().stream()
                .filter(workspace -> visibleWorkspaceIds.contains(workspace.id()))
                .map(workspace -> withCurrentUserRole(workspace, roleForWorkspace(currentUser, workspace.id())))
                .toList();
        List<ContainerInstanceResponse> containers = containers().stream()
                .filter(container -> visibleWorkspaceIds.contains(container.workspaceId()))
                .filter(container -> platformAdmin || container.ownerId().equals(currentUser.id()))
                .toList();
        List<ImageSummaryResponse> images = images().stream()
                .filter(image -> image.visibleWorkspaceIds().stream().anyMatch(visibleWorkspaceIds::contains))
                .toList();
        List<NodePoolResponse> nodePools = platformAdmin ? nodePools() : List.of();
        List<AuditLogResponse> auditLogs = platformAdmin ? auditLogs() : List.of();

        PlatformMetricsResponse metrics = new PlatformMetricsResponse(
                workspaces.size(),
                (int) containers.stream().filter(container -> "Running".equals(container.status())).count(),
                images.size(),
                (int) nodePools.stream().filter(pool -> pool.allocatableGpuCards() > 0).count(),
                workspaces.stream().mapToDouble(workspace -> workspace.usage().cpuCores()).sum(),
                workspaces.stream().mapToDouble(workspace -> workspace.usage().gpuCards()).sum(),
                auditLogs.size()
        );

        return new PlatformOverviewResponse(
                currentUser,
                metrics,
                workspaces,
                resourceSpecs(),
                images,
                containers,
                nodePools,
                auditLogs
        );
    }

    public List<WorkspaceSummaryResponse> listWorkspaces() {
        CurrentUserResponse currentUser = currentUser();
        Set<String> workspaceIds = currentUser.workspaceRoles().stream()
                .map(WorkspaceRoleResponse::workspaceId)
                .collect(java.util.stream.Collectors.toSet());
        return workspaces().stream()
                .filter(workspace -> workspaceIds.contains(workspace.id()))
                .map(workspace -> withCurrentUserRole(workspace, roleForWorkspace(currentUser, workspace.id())))
                .toList();
    }

    public List<ContainerInstanceResponse> listContainers(String workspaceId) {
        ensureWorkspaceAccess(workspaceId);
        CurrentUserResponse currentUser = currentUser();
        boolean canViewAll = currentUser.globalRoles().contains("PlatformAdmin")
                || "WorkspaceAdmin".equals(roleForWorkspace(currentUser, workspaceId));
        return containers().stream()
                .filter(container -> workspaceId.equals(container.workspaceId()))
                .filter(container -> canViewAll || container.ownerId().equals(currentUser.id()))
                .toList();
    }

    public ContainerOperationResponse createContainer(String workspaceId, CreateContainerRequest request) {
        ensureWorkspaceAccess(workspaceId);
        CceOperationPlan plan = cceAdapter.planCreateDevelopmentContainer(workspaceId, request);
        return operationResponse("CREATE_CONTAINER", "开发容器创建请求已接收", plan);
    }

    public ContainerOperationResponse runContainerCommand(String containerId, String command) {
        ensureContainerAccess(containerId);
        CceOperationPlan plan = cceAdapter.planContainerCommand(containerId, command);
        return operationResponse(command, "容器生命周期操作已接收", plan);
    }

    private CurrentUserResponse currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication is required");
        }
        String userId = authentication.getName();
        boolean platformAdmin = hasAuthority(authentication, "ROLE_PLATFORM_ADMIN");
        boolean developer = hasAuthority(authentication, "ROLE_DEVELOPER");
        if (!platformAdmin && !developer) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Insufficient role assignment");
        }
        List<String> globalRoles = platformAdmin ? List.of("PlatformAdmin") : List.of("Developer");
        List<WorkspaceRoleResponse> workspaceRoles = platformAdmin
                ? List.of(
                        new WorkspaceRoleResponse("ws-foundation", "WorkspaceAdmin"),
                        new WorkspaceRoleResponse("ws-llm", "WorkspaceAdmin")
                )
                : List.of(new WorkspaceRoleResponse("ws-foundation", "Developer"));
        String displayName = authentication.getPrincipal() instanceof Jwt jwt
                ? jwt.getClaimAsString("display_name")
                : userId;
        return new CurrentUserResponse(
                userId,
                displayName == null || displayName.isBlank() ? userId : displayName,
                globalRoles,
                workspaceRoles
        );
    }

    private static boolean hasAuthority(Authentication authentication, String authority) {
        return authentication.getAuthorities().stream()
                .anyMatch(grantedAuthority -> authority.equals(grantedAuthority.getAuthority()));
    }

    private static String roleForWorkspace(CurrentUserResponse currentUser, String workspaceId) {
        return currentUser.workspaceRoles().stream()
                .filter(role -> role.workspaceId().equals(workspaceId))
                .map(WorkspaceRoleResponse::role)
                .findFirst()
                .orElse("Viewer");
    }

    private static WorkspaceSummaryResponse withCurrentUserRole(
            WorkspaceSummaryResponse workspace,
            String currentUserRole
    ) {
        return new WorkspaceSummaryResponse(
                workspace.id(),
                workspace.name(),
                workspace.description(),
                workspace.ownerName(),
                workspace.namespace(),
                workspace.status(),
                currentUserRole,
                workspace.quota(),
                workspace.usage()
        );
    }

    private List<WorkspaceSummaryResponse> workspaces() {
        return List.of(
                new WorkspaceSummaryResponse(
                        "ws-foundation",
                        "基础算法平台组",
                        "统一承载基础算法研发、公共镜像验证和平台能力试点。",
                        "陈明",
                        "ailb-foundation",
                        "Active",
                        "WorkspaceAdmin",
                        new WorkspaceQuotaResponse(256, 1024, 16, 8192, 120),
                        new WorkspaceUsageResponse(96, 384, 6, 2048, 18)
                ),
                new WorkspaceSummaryResponse(
                        "ws-llm",
                        "大模型应用组",
                        "面向 LLM 微调、评测和企业应用原型开发。",
                        "李娜",
                        "ailb-llm",
                        "Active",
                        "Developer",
                        new WorkspaceQuotaResponse(512, 2048, 32, 16384, 200),
                        new WorkspaceUsageResponse(184, 736, 10, 4096, 34)
                )
        );
    }

    private List<ResourceSpecResponse> resourceSpecs() {
        return List.of(
                new ResourceSpecResponse("small", "small", 2, 8, 0, "轻量开发、代码调试", true),
                new ResourceSpecResponse("medium", "medium", 4, 16, 0, "常规开发", true),
                new ResourceSpecResponse("large", "large", 8, 32, 0, "数据处理、重型开发", true),
                new ResourceSpecResponse("gpu-small", "gpu-small", 8, 32, 1, "模型调试", true),
                new ResourceSpecResponse("gpu-medium", "gpu-medium", 16, 64, 2, "模型训练、微调", true)
        );
    }

    private List<ImageSummaryResponse> images() {
        return List.of(
                new ImageSummaryResponse(
                        "img-pytorch-241",
                        "PyTorch CUDA",
                        "2.4.1-cuda12.4",
                        "BASE",
                        "harbor.internal/ailb/pytorch",
                        "PyTorch",
                        "12.4",
                        List.of("ws-foundation", "ws-llm"),
                        true
                ),
                new ImageSummaryResponse(
                        "img-jupyter-cpu",
                        "JupyterLab Python",
                        "3.11",
                        "BASE",
                        "harbor.internal/ailb/jupyter-python",
                        "Python",
                        null,
                        List.of("ws-foundation", "ws-llm"),
                        true
                ),
                new ImageSummaryResponse(
                        "img-vscode-llm",
                        "VS Code Server LLM",
                        "2026.07",
                        "WORKSPACE",
                        "harbor.internal/llm/vscode-server",
                        "Transformers",
                        "12.4",
                        List.of("ws-llm"),
                        false
                )
        );
    }

    private List<ContainerInstanceResponse> containers() {
        Instant now = clock.instant();
        return List.of(
                new ContainerInstanceResponse(
                        "cnt-lab-001",
                        "jupyter-feature-store",
                        "ws-foundation",
                        "user-platform-admin",
                        "img-jupyter-cpu",
                        "medium",
                        "Running",
                        "https://ide.internal/ailb/cnt-lab-001",
                        now.minusSeconds(420)
                ),
                new ContainerInstanceResponse(
                        "cnt-gpu-014",
                        "llm-sft-debug",
                        "ws-llm",
                        "user-platform-admin",
                        "img-pytorch-241",
                        "gpu-small",
                        "Stopped",
                        null,
                        now.minusSeconds(3600)
                ),
                new ContainerInstanceResponse(
                        "cnt-gpu-021",
                        "eval-runner",
                        "ws-llm",
                        "user-zhangsan",
                        "img-vscode-llm",
                        "gpu-medium",
                        "Failed",
                        null,
                        now.minusSeconds(900)
                )
        );
    }

    private List<NodePoolResponse> nodePools() {
        return List.of(
                new NodePoolResponse("np-cpu-general", "cpu-general", "cce-prod-a", "CPU", 24, 24, 0),
                new NodePoolResponse("np-gpu-a800", "gpu-a800", "cce-prod-a", "GPU", 8, 7, 32)
        );
    }

    private List<AuditLogResponse> auditLogs() {
        Instant now = clock.instant();
        return List.of(
                new AuditLogResponse("audit-001", "平台管理员", "workspace:create", "Workspace", "大模型应用组", "SUCCESS", now.minusSeconds(7200)),
                new AuditLogResponse("audit-002", "平台管理员", "quota:update", "WorkspaceQuota", "基础算法平台组", "SUCCESS", now.minusSeconds(3600)),
                new AuditLogResponse("audit-003", "张三", "container:start", "ContainerInstance", "eval-runner", "FAILED", now.minusSeconds(900))
        );
    }

    private void ensureWorkspaceAccess(String workspaceId) {
        boolean visible = listWorkspaces().stream().anyMatch(workspace -> workspace.id().equals(workspaceId));
        if (!visible) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Workspace not found");
        }
    }

    private void ensureContainerAccess(String containerId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        ContainerInstanceResponse container = containers().stream()
                .filter(item -> item.id().equals(containerId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Container not found"));
        boolean platformAdmin = hasAuthority(authentication, "ROLE_PLATFORM_ADMIN");
        if (!platformAdmin && !container.ownerId().equals(authentication.getName())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Container not found");
        }
    }

    private ContainerOperationResponse operationResponse(String command, String message, CceOperationPlan plan) {
        return new ContainerOperationResponse(
                command.toLowerCase() + "-" + UUID.randomUUID(),
                "ACCEPTED",
                message,
                plan.dryRun(),
                plan.plannedResources(),
                clock.instant()
        );
    }
}
