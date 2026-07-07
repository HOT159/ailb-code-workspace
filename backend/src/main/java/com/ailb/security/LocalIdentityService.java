package com.ailb.security;

import com.ailb.config.AilbSecurityProperties;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.crypto.password.PasswordEncoder;

public class LocalIdentityService {

    public static final String PLATFORM_ADMIN_ROLE = "PLATFORM_ADMIN";
    public static final String DEVELOPER_ROLE = "DEVELOPER";

    private final Map<String, String> displayNames;
    private final InMemoryUserDetailsManager userDetailsManager;

    public LocalIdentityService(AilbSecurityProperties properties, PasswordEncoder passwordEncoder) {
        Map<String, String> names = new LinkedHashMap<>();
        InMemoryUserDetailsManager users = new InMemoryUserDetailsManager();

        addUser(users, names, properties.admin(), PLATFORM_ADMIN_ROLE, passwordEncoder);
        if (properties.developer() != null && properties.developer().isConfigured()) {
            if (properties.admin().username().equals(properties.developer().username())) {
                throw new IllegalStateException("Admin and developer usernames must be different");
            }
            if (properties.developer().displayName() == null || properties.developer().displayName().isBlank()) {
                throw new IllegalStateException("Configured developer account requires a display name");
            }
            addUser(users, names, properties.developer(), DEVELOPER_ROLE, passwordEncoder);
        }

        this.displayNames = Map.copyOf(names);
        this.userDetailsManager = users;
    }

    public InMemoryUserDetailsManager userDetailsManager() {
        return userDetailsManager;
    }

    public String displayName(String username) {
        return displayNames.getOrDefault(username, username);
    }

    private static void addUser(
            InMemoryUserDetailsManager users,
            Map<String, String> names,
            AilbSecurityProperties.LocalUser account,
            String role,
            PasswordEncoder passwordEncoder
    ) {
        UserDetails user = User.withUsername(account.username())
                .password(passwordEncoder.encode(account.password()))
                .roles(role)
                .build();
        users.createUser(user);
        names.put(account.username(), account.displayName());
    }
}
