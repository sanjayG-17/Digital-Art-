package com.example.DigitalArt.dto;

import lombok.Data;

@Data
public class PaymentVerifyRequest {
    private Long internalOrderId;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
}
