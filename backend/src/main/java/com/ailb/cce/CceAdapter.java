package com.ailb.cce;

import com.ailb.dto.CreateContainerRequest;

public interface CceAdapter {

    CceOperationPlan planCreateDevelopmentContainer(String workspaceId, CreateContainerRequest request);

    CceOperationPlan planContainerCommand(String containerId, String command);
}
