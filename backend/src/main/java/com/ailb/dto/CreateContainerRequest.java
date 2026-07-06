package com.ailb.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateContainerRequest(
        @NotBlank String name,
        @NotBlank String imageId,
        @NotBlank String resourceSpecId,
        String storageVolumeId
) {
}
