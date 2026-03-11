package com.example.DigitalArt.dto;

import lombok.Data;

@Data
public class CustomRequestRequest {
    private String description;
    private double budget;
    private Long userId; // Customer
    private Long artistId; // Optional initial target artist
    private String artType;
}
