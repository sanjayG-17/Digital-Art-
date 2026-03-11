package com.example.DigitalArt.Services.interfaces;

import com.example.DigitalArt.dto.LoginRequest;
import com.example.DigitalArt.dto.RegisterRequest;
import com.example.DigitalArt.dto.UserResponse;

import java.util.List;

public interface UserService {
    UserResponse registerUser(RegisterRequest request);

    UserResponse loginUser(LoginRequest request);

    List<UserResponse> getAllUsers();

    UserResponse getUserById(Long id);

    UserResponse updateUser(Long id, RegisterRequest request);

    void deleteUser(Long id);
}
