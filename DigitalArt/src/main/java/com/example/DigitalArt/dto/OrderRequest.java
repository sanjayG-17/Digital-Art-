package com.example.DigitalArt.dto;

import lombok.Data;

@Data
public class OrderRequest {
    private Long userId;
    private Long artworkId;
    private String customerName;
    private String customerEmail;
    private String customerAddress;
}
