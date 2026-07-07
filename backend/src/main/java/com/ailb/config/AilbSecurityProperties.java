package com.ailb.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "ailb.security")
public record AilbSecurityProperties(
        @NotBlank String issuer,
        @NotBlank @Size(min = 32) String jwtSecret,
        @NotNull Duration tokenTtl,
        boolean secureCookie,
        @Valid @NotNull LocalUser admin,
        LocalUser developer
) {
    public AilbSecurityProperties {
        requireConfigured(admin, "admin");
        if (developer != null && !developer.isConfigured()) {
            developer = null;
        }
        if (tokenTtl != null && (tokenTtl.compareTo(Duration.ofMinutes(5)) < 0
                || tokenTtl.compareTo(Duration.ofHours(24)) > 0)) {
            throw new IllegalArgumentException("ailb.security.token-ttl must be between 5 minutes and 24 hours");
        }
    }

    public record LocalUser(
            String username,
            String password,
            String displayName
    ) {
        public boolean isConfigured() {
            return username != null && !username.isBlank() && password != null && !password.isBlank();
        }
    }

    private static void requireConfigured(LocalUser user, String label) {
        if (user == null || user.username() == null || user.username().isBlank()
                || user.password() == null || user.password().isBlank()
                || user.displayName() == null || user.displayName().isBlank()) {
            throw new IllegalArgumentException("ailb.security." + label + " must define username, password, and display name");
        }
    }
}
