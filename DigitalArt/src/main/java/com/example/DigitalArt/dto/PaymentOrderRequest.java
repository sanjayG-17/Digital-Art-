package com.example.DigitalArt.dto;

import lombok.Data;

@Data
public class PaymentOrderRequest {
    private Long orderId;
    private String currency; // INR
}
