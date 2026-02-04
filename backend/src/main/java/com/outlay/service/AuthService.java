package com.outlay.service;

import com.outlay.config.DataLoader;
import com.outlay.config.JwtService;
import com.outlay.dto.request.LoginRequest;
import com.outlay.dto.request.RefreshTokenRequest;
import com.outlay.dto.request.RegisterRequest;
import com.outlay.dto.response.AuthResponse;
import com.outlay.dto.response.UserResponse;
import com.outlay.exception.BadRequestException;
import com.outlay.model.User;
import com.outlay.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .currency(request.getCurrency() != null ? request.getCurrency() : "CAD")
                .build();

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser, savedUser.getId());
        String refreshToken = jwtService.generateRefreshToken(savedUser, savedUser.getId());

        return AuthResponse.of(
                token,
                refreshToken,
                jwtService.getJwtExpiration(),
                UserResponse.fromUser(savedUser)
        );
    }

    public AuthResponse login(LoginRequest request) {
        // Ensure demo account exists on first login attempt (e.g. if DataLoader didn't run)
        ensureDemoUserExists(request.getEmail(), request.getPassword());

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow();

        String token = jwtService.generateToken(user, user.getId());
        String refreshToken = jwtService.generateRefreshToken(user, user.getId());

        return AuthResponse.of(
                token,
                refreshToken,
                jwtService.getJwtExpiration(),
                UserResponse.fromUser(user)
        );
    }

    private void ensureDemoUserExists(String email, String password) {
        if (!DataLoader.DEMO_EMAIL.equals(email) || !DataLoader.DEMO_PASSWORD.equals(password)) {
            return;
        }
        if (userRepository.existsByEmail(DataLoader.DEMO_EMAIL)) {
            return;
        }
        User demoUser = User.builder()
                .email(DataLoader.DEMO_EMAIL)
                .password(passwordEncoder.encode(DataLoader.DEMO_PASSWORD))
                .firstName("Demo")
                .lastName("User")
                .currency("CAD")
                .build();
        userRepository.save(demoUser);
    }

    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String refreshToken = request.getRefreshToken();
        String userEmail = jwtService.extractUsername(refreshToken);

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new BadRequestException("Invalid refresh token"));

        if (!jwtService.isTokenValid(refreshToken, user)) {
            throw new BadRequestException("Invalid or expired refresh token");
        }

        String newToken = jwtService.generateToken(user, user.getId());
        String newRefreshToken = jwtService.generateRefreshToken(user, user.getId());

        return AuthResponse.of(
                newToken,
                newRefreshToken,
                jwtService.getJwtExpiration(),
                UserResponse.fromUser(user)
        );
    }
}
