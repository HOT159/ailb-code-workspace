package com.ailb.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ailb.cce.DryRunCceAdapter;
import com.ailb.service.PlatformOverviewService;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class PlatformOverviewControllerTest {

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
        mockMvc = MockMvcBuilders.standaloneSetup(new PlatformOverviewController(service)).build();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getOverviewReturnsInitialPlatformModel() throws Exception {
        mockMvc.perform(get("/api/platform/overview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentUser.globalRoles[0]").value("PlatformAdmin"))
                .andExpect(jsonPath("$.metrics.totalWorkspaces").value(2))
                .andExpect(jsonPath("$.workspaces[0].namespace").value("ailb-foundation"))
                .andExpect(jsonPath("$.resourceSpecs[3].id").value("gpu-small"))
                .andExpect(jsonPath("$.containers[0].status").value("Running"));
    }
}
