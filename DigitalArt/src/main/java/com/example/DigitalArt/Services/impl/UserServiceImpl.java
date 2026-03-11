package com.example.DigitalArt.Services.impl;

import com.example.DigitalArt.Entity.ArtistProfile;
import com.example.DigitalArt.Entity.Role;
import com.example.DigitalArt.Entity.User;
import com.example.DigitalArt.Repository.ArtistProfileRepository;
import com.example.DigitalArt.Repository.UserRepository;
import com.example.DigitalArt.Services.interfaces.UserService;
import com.example.DigitalArt.dto.LoginRequest;
import com.example.DigitalArt.dto.RegisterRequest;
import com.example.DigitalArt.dto.UserResponse;
import com.example.DigitalArt.exception.BadRequestException;
import com.example.DigitalArt.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final ArtistProfileRepository artistProfileRepository;

    @Override
    @Transactional
    public UserResponse registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already exists");
        }

        if (!isValidPassword(request.getPassword())) {
            throw new BadRequestException(
                    "Password must be at least 8 characters long, include an uppercase letter, a lowercase letter, a digit, and a special character.");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(request.getPassword()) // In a real app, password should be hashed
                .role(request.getRole())
                .build();

        User savedUser = userRepository.save(user);

        // Create empty artist profile if role is ARTIST
        if (savedUser.getRole() == Role.ARTIST) {
            ArtistProfile profile = ArtistProfile.builder()
                    .user(savedUser)
                    .bio("New artist join the platform")
                    .specialties("")
                    .build();
            artistProfileRepository.save(profile);
        }

        return mapToResponse(savedUser);
    }

    @Override
    public UserResponse loginUser(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getPassword().equals(request.getPassword())) {
            throw new BadRequestException("Invalid credentials");
        }

        return mapToResponse(user);
    }

    @Override
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return mapToResponse(user);
    }

    @Override
    public UserResponse updateUser(Long id, RegisterRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setRole(request.getRole());

        User updatedUser = userRepository.save(user);
        return mapToResponse(updatedUser);
    }

    @Override
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User not found with id: " + id);
        }
        userRepository.deleteById(id);
    }

    private boolean isValidPassword(String password) {
        if (password == null || password.length() < 8)
            return false;
        boolean hasUppercase = !password.equals(password.toLowerCase());
        boolean hasLowercase = !password.equals(password.toUpperCase());
        boolean hasDigit = password.matches(".*\\d.*");
        boolean hasSpecial = password.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?].*");
        return hasUppercase && hasLowercase && hasDigit && hasSpecial;
    }

    private UserResponse mapToResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());
        response.setCreatedAt(user.getCreatedAt());
        return response;
    }
}
