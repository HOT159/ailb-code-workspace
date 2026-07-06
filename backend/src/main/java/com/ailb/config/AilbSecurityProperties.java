package com.ailb.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "ailb.security")
public record AilbSecurityProperties(
        String demoUserId
) {
}
