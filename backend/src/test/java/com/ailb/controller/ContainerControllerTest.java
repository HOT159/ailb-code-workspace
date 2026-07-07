package com.ailb.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ailb.cce.DryRunCceAdapter;
import com.ailb.service.PlatformOverviewService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

class ContainerControllerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.getContext().setAuthentication(
                new TestingAuthenticationToken("admin", null, "ROLE_PLATFORM_ADMIN")
        );
        PlatformOverviewService service = new PlatformOverviewService(
                Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC),
                new DryRunCceAdapter()
        );
        mockMvc = MockMvcBuilders.standaloneSetup(new ContainerController(service)).build();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createContainerReturnsAcceptedDryRunPlan() throws Exception {
        String requestBody = new ObjectMapper().writeValueAsString(new TestCreateContainerRequest(
                "notebook-gpu",
                "img-pytorch-241",
                "gpu-small",
                "vol-home-001"
        ));

        mockMvc.perform(post("/api/workspaces/ws-llm/containers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.dryRun").value(true))
                .andExpect(jsonPath("$.plannedResources[1]").value("StatefulSet:notebook-gpu"));
    }

    private record TestCreateContainerRequest(
            String name,
            String imageId,
            String resourceSpecId,
            String storageVolumeId
    ) {
    }
}
