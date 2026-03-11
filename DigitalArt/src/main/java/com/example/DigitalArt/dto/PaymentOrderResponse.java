package com.example.DigitalArt.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaymentOrderResponse {
    private String razorpayOrderId;
    private String currency;
    private long amount; // amount in paise (INR smallest unit)
    private String keyId; // public Razorpay key to send to frontend
    private Long internalOrderId;
    private String artworkTitle;
    private String customerName;
    private String customerEmail;
}
