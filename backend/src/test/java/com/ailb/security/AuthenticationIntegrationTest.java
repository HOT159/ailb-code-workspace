package com.ailb.security;

import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(properties = {
        "spring.profiles.active=local",
        "ailb.security.jwt-secret=test-only-secret-key-with-at-least-32-bytes",
        "ailb.security.admin.username=admin",
        "ailb.security.admin.password=test-admin-password",
        "ailb.security.admin.display-name=Platform Administrator",
        "ailb.security.developer.username=developer",
        "ailb.security.developer.password=test-developer-password",
        "ailb.security.developer.display-name=Developer"
})
@AutoConfigureMockMvc
class AuthenticationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void protectedEndpointRejectsAnonymousRequests() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void loginIssuesHttpOnlyCookieAndReturnsAdminRole() throws Exception {
        LoginExchange exchange = login("admin", "test-admin-password");

        mockMvc.perform(get("/api/auth/me").cookie(exchange.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value("admin"))
                .andExpect(jsonPath("$.globalRoles[0]").value("PlatformAdmin"));
    }

    @Test
    void invalidCredentialsReturnStableAuthenticationError() throws Exception {
        CsrfExchange csrf = csrf();
        mockMvc.perform(post("/api/auth/login")
                        .cookie(csrf.cookie())
                        .header(csrf.headerName(), csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"username":"admin","password":"wrong-password"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("AUTHENTICATION_FAILED"));
    }

    @Test
    void loginRequiresCsrfProtection() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"username":"admin","password":"test-admin-password"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void developerCannotReceiveAdminConsoleData() throws Exception {
        LoginExchange developer = login("developer", "test-developer-password");

        mockMvc.perform(get("/api/platform/overview").cookie(developer.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentUser.globalRoles[0]").value("Developer"))
                .andExpect(jsonPath("$.workspaces", hasSize(1)))
                .andExpect(jsonPath("$.containers", empty()))
                .andExpect(jsonPath("$.nodePools", empty()))
                .andExpect(jsonPath("$.auditLogs", empty()));
    }

    @Test
    void adminReceivesAdminConsoleData() throws Exception {
        LoginExchange admin = login("admin", "test-admin-password");

        mockMvc.perform(get("/api/platform/overview").cookie(admin.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentUser.globalRoles[0]").value("PlatformAdmin"))
                .andExpect(jsonPath("$.workspaces", hasSize(2)))
                .andExpect(jsonPath("$.nodePools", hasSize(2)))
                .andExpect(jsonPath("$.auditLogs", hasSize(3)));
    }

    @Test
    void developerCannotOperateAnotherUsersContainer() throws Exception {
        LoginExchange developer = login("developer", "test-developer-password");
        CsrfExchange csrf = csrf();

        mockMvc.perform(post("/api/containers/cnt-lab-001/start")
                        .cookie(developer.accessToken(), csrf.cookie())
                        .header(csrf.headerName(), csrf.token()))
                .andExpect(status().isNotFound());
    }

    private LoginExchange login(String username, String password) throws Exception {
        CsrfExchange csrf = csrf();
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .cookie(csrf.cookie())
                        .header(csrf.headerName(), csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new Credentials(username, password))))
                .andExpect(status().isOk())
                .andExpect(cookie().httpOnly(CookieBearerTokenResolver.ACCESS_TOKEN_COOKIE, true))
                .andReturn();
        Cookie accessToken = result.getResponse().getCookie(CookieBearerTokenResolver.ACCESS_TOKEN_COOKIE);
        if (accessToken == null) {
            throw new AssertionError("Access token cookie was not issued");
        }
        return new LoginExchange(accessToken);
    }

    private CsrfExchange csrf() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();
        MockHttpServletResponse response = result.getResponse();
        JsonNode payload = objectMapper.readTree(response.getContentAsByteArray());
        Cookie cookie = response.getCookie("XSRF-TOKEN");
        if (cookie == null) {
            throw new AssertionError("CSRF cookie was not issued");
        }
        return new CsrfExchange(cookie, payload.get("headerName").asText(), payload.get("token").asText());
    }

    private record Credentials(String username, String password) {
    }

    private record CsrfExchange(Cookie cookie, String headerName, String token) {
    }

    private record LoginExchange(Cookie accessToken) {
    }
}
