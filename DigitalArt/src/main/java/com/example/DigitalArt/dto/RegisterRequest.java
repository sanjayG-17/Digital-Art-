package com.example.DigitalArt.dto;

import com.example.DigitalArt.Entity.Role;
import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private Role role;
}
