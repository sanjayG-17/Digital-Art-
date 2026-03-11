package com.example.DigitalArt.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ArtistProfileRequest {
    private Long userId;
    private String bio;
    private String specialties;
    private String portfolioUrl;
}
