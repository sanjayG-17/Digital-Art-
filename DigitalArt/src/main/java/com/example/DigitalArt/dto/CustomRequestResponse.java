package com.example.DigitalArt.dto;

import com.example.DigitalArt.Entity.CustomRequestStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CustomRequestResponse {
    private Long id;
    private String description;
    private double budget;
    private CustomRequestStatus status;
    private String artType;
    private Long userId;
    private String userName;
    private Long artistId;
    private String artistName;
    private String declineReason;
    private LocalDateTime createdAt;
}
