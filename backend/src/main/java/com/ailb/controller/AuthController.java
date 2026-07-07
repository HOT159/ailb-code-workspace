package com.ailb.controller;

import com.ailb.config.AilbSecurityProperties;
import com.ailb.dto.AuthSessionResponse;
import com.ailb.dto.CsrfTokenResponse;
import com.ailb.dto.LoginRequest;
import com.ailb.security.CookieBearerTokenResolver;
import com.ailb.service.AuthenticationService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.time.Duration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ResponseStatus;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationService authenticationService;
    private final AilbSecurityProperties securityProperties;

    public AuthController(
            AuthenticationService authenticationService,
            AilbSecurityProperties securityProperties
    ) {
        this.authenticationService = authenticationService;
        this.securityProperties = securityProperties;
    }

    @GetMapping("/csrf")
    public CsrfTokenResponse csrf(CsrfToken csrfToken) {
        return new CsrfTokenResponse(csrfToken.getToken(), csrfToken.getHeaderName());
    }

    @PostMapping("/login")
    public AuthSessionResponse login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthenticationService.LoginResult result = authenticationService.login(request);
        response.addHeader(HttpHeaders.SET_COOKIE, accessTokenCookie(
                result.token(),
                securityProperties.tokenTtl()
        ).toString());
        return result.session();
    }

    @GetMapping("/me")
    public AuthSessionResponse me(Authentication authentication) {
        return authenticationService.currentSession(authentication);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, accessTokenCookie("", Duration.ZERO).toString());
    }

    private ResponseCookie accessTokenCookie(String value, Duration maxAge) {
        return ResponseCookie.from(CookieBearerTokenResolver.ACCESS_TOKEN_COOKIE, value)
                .httpOnly(true)
                .secure(securityProperties.secureCookie())
                .sameSite("Lax")
                .path("/")
                .maxAge(maxAge)
                .build();
    }
}
