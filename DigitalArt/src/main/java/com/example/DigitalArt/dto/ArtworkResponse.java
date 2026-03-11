package com.example.DigitalArt.dto;

import com.example.DigitalArt.Entity.ArtType;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ArtworkResponse {
    private Long id;
    private String title;
    private String description;
    private double price;
    private String imageUrl;
    private ArtType artType;
    private LocalDateTime createdAt;
    private Long userId;
    private String userName;
    private Long likesCount;
    private Long viewCount;
}
