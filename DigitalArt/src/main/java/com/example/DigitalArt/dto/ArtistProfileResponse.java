package com.example.DigitalArt.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ArtistProfileResponse {
    private Long id;
    private Long userId;
    private String userName;
    private String bio;
    private String specialties;
    private String portfolioUrl;
}
