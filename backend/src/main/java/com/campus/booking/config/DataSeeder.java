package com.campus.booking.config;

import com.campus.booking.enums.Role;
import com.campus.booking.model.User;
import com.campus.booking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (!userRepository.existsByEmail("admin@campus.com")) {
            User admin = User.builder()
                    .name("Admin User")
                    .email("admin@campus.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .phone("1234567890")
                    .build();
            userRepository.save(admin);
            System.out.println("Admin user seeded: admin@campus.com / admin123");
        }
    }
}
