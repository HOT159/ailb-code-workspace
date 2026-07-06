package com.ailb.controller;

import com.ailb.dto.ContainerOperationResponse;
import com.ailb.dto.CreateContainerRequest;
import com.ailb.service.PlatformOverviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ContainerController {

    private final PlatformOverviewService overviewService;

    public ContainerController(PlatformOverviewService overviewService) {
        this.overviewService = overviewService;
    }

    @PostMapping("/workspaces/{workspaceId}/containers")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ContainerOperationResponse createContainer(
            @PathVariable String workspaceId,
            @Valid @RequestBody CreateContainerRequest request
    ) {
        return overviewService.createContainer(workspaceId, request);
    }

    @PostMapping("/containers/{containerId}/start")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ContainerOperationResponse startContainer(@PathVariable String containerId) {
        return overviewService.runContainerCommand(containerId, "START_CONTAINER");
    }

    @PostMapping("/containers/{containerId}/stop")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ContainerOperationResponse stopContainer(@PathVariable String containerId) {
        return overviewService.runContainerCommand(containerId, "STOP_CONTAINER");
    }

    @PostMapping("/containers/{containerId}/restart")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ContainerOperationResponse restartContainer(@PathVariable String containerId) {
        return overviewService.runContainerCommand(containerId, "RESTART_CONTAINER");
    }

    @DeleteMapping("/containers/{containerId}")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ContainerOperationResponse deleteContainer(@PathVariable String containerId) {
        return overviewService.runContainerCommand(containerId, "DELETE_CONTAINER");
    }
}
