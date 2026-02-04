package com.outlay.service;

import com.outlay.dto.request.ChangePasswordRequest;
import com.outlay.dto.request.UpdateProfileRequest;
import com.outlay.dto.response.UserResponse;
import com.outlay.exception.BadRequestException;
import com.outlay.exception.ResourceNotFoundException;
import com.outlay.model.User;
import com.outlay.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    public UserResponse getUserResponse(Long id) {
        User user = getUserById(id);
        return UserResponse.fromUser(user);
    }

    @Transactional
    public UserResponse updateProfile(Long id, UpdateProfileRequest request) {
        User user = getUserById(id);

        if (request.getFirstName() != null) {
            user.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null) {
            user.setLastName(request.getLastName());
        }
        if (request.getCurrency() != null) {
            user.setCurrency(request.getCurrency());
        }
        if (request.getAvatarUrl() != null) {
            user.setAvatarUrl(request.getAvatarUrl());
        }

        User saved = userRepository.save(user);
        return UserResponse.fromUser(saved);
    }

    @Transactional
    public UserResponse updateUser(Long id, String firstName, String lastName, String currency) {
        User user = getUserById(id);

        if (firstName != null) {
            user.setFirstName(firstName);
        }
        if (lastName != null) {
            user.setLastName(lastName);
        }
        if (currency != null) {
            user.setCurrency(currency);
        }

        User saved = userRepository.save(user);
        return UserResponse.fromUser(saved);
    }

    @Transactional
    public void changePassword(Long id, ChangePasswordRequest request) {
        User user = getUserById(id);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Transactional
    public void deleteAccount(Long id) {
        User user = getUserById(id);
        userRepository.delete(user);
    }

    public List<Long> getAllActiveUserIds() {
        return userRepository.findAllActiveUserIds();
    }
}
