package com.ailb.controller;

import com.ailb.dto.PlatformOverviewResponse.ContainerInstanceResponse;
import com.ailb.dto.PlatformOverviewResponse.WorkspaceSummaryResponse;
import com.ailb.service.PlatformOverviewService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces")
public class WorkspaceController {

    private final PlatformOverviewService overviewService;

    public WorkspaceController(PlatformOverviewService overviewService) {
        this.overviewService = overviewService;
    }

    @GetMapping
    public List<WorkspaceSummaryResponse> listWorkspaces() {
        return overviewService.listWorkspaces();
    }

    @GetMapping("/{workspaceId}/containers")
    public List<ContainerInstanceResponse> listContainers(@PathVariable String workspaceId) {
        return overviewService.listContainers(workspaceId);
    }
}
