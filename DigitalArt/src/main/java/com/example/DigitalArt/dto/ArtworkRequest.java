package com.example.DigitalArt.dto;

import com.example.DigitalArt.Entity.ArtType;
import lombok.Data;

@Data
public class ArtworkRequest {
    private String title;
    private String description;
    private double price;
    private String imageUrl;
    private ArtType artType;
    private Long userId;
}
