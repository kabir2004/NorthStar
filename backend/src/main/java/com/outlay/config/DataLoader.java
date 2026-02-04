package com.outlay.config;

import com.outlay.model.User;
import com.outlay.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataLoader implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public static final String DEMO_EMAIL = "demo@outlay.app";
    public static final String DEMO_PASSWORD = "password123";

    @Override
    public void run(ApplicationArguments args) {
        if (userRepository.existsByEmail(DEMO_EMAIL)) {
            return;
        }

        User demoUser = User.builder()
                .email(DEMO_EMAIL)
                .password(passwordEncoder.encode(DEMO_PASSWORD))
                .firstName("Demo")
                .lastName("User")
                .currency("CAD")
                .build();

        userRepository.save(demoUser);
        log.info("Demo account created: {} / {}", DEMO_EMAIL, DEMO_PASSWORD);
    }
}
