package com.ailb.service;

import com.ailb.dto.AuthSessionResponse;
import com.ailb.dto.LoginRequest;
import com.ailb.security.LocalIdentityService;
import com.ailb.security.TokenService;
import java.time.Instant;
import java.util.List;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

public class AuthenticationService {

    private final AuthenticationManager authenticationManager;
    private final LocalIdentityService identityService;
    private final TokenService tokenService;

    public AuthenticationService(
            AuthenticationManager authenticationManager,
            LocalIdentityService identityService,
            TokenService tokenService
    ) {
        this.authenticationManager = authenticationManager;
        this.identityService = identityService;
        this.tokenService = tokenService;
    }

    public LoginResult login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(request.username(), request.password())
        );
        TokenService.IssuedToken token = tokenService.issue(authentication);
        return new LoginResult(token.value(), session(authentication, token.expiresAt()));
    }

    public AuthSessionResponse currentSession(Authentication authentication) {
        Instant expiresAt = authentication instanceof JwtAuthenticationToken jwtAuthentication
                ? jwtAuthentication.getToken().getExpiresAt()
                : null;
        return session(authentication, expiresAt);
    }

    private AuthSessionResponse session(Authentication authentication, Instant expiresAt) {
        List<String> roles = authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .filter(authority -> authority.startsWith("ROLE_"))
                .map(AuthenticationService::toApiRole)
                .toList();
        return new AuthSessionResponse(
                authentication.getName(),
                identityService.displayName(authentication.getName()),
                roles,
                expiresAt
        );
    }

    private static String toApiRole(String authority) {
        return switch (authority) {
            case "ROLE_PLATFORM_ADMIN" -> "PlatformAdmin";
            case "ROLE_DEVELOPER" -> "Developer";
            default -> authority.substring("ROLE_".length());
        };
    }

    public record LoginResult(String token, AuthSessionResponse session) {
    }
}
