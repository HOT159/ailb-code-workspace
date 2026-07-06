package com.ailb.controller;

import com.ailb.dto.SystemStatusResponse;
import java.time.Clock;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/system")
public class SystemStatusController {

    private final Clock clock;

    public SystemStatusController(Clock clock) {
        this.clock = clock;
    }

    @GetMapping("/status")
    public SystemStatusResponse getStatus() {
        return new SystemStatusResponse("ailb-backend", "UP", clock.instant());
    }
}
