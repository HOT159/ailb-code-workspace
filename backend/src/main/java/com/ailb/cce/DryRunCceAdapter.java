package com.ailb.cce;

import com.ailb.dto.CreateContainerRequest;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class DryRunCceAdapter implements CceAdapter {

    @Override
    public CceOperationPlan planCreateDevelopmentContainer(String workspaceId, CreateContainerRequest request) {
        return new CceOperationPlan(true, List.of(
                "Namespace:" + workspaceId,
                "StatefulSet:" + request.name(),
                "PersistentVolumeClaim:" + request.storageVolumeId(),
                "Service:" + request.name(),
                "Ingress:" + request.name()
        ));
    }

    @Override
    public CceOperationPlan planContainerCommand(String containerId, String command) {
        return new CceOperationPlan(true, List.of(
                "ContainerInstance:" + containerId,
                "LifecycleCommand:" + command
        ));
    }
}
