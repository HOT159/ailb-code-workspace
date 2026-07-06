package com.ailb.controller;

import com.ailb.dto.PlatformOverviewResponse;
import com.ailb.service.PlatformOverviewService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/platform")
public class PlatformOverviewController {

    private final PlatformOverviewService overviewService;

    public PlatformOverviewController(PlatformOverviewService overviewService) {
        this.overviewService = overviewService;
    }

    @GetMapping("/overview")
    public PlatformOverviewResponse getOverview() {
        return overviewService.getOverview();
    }
}
