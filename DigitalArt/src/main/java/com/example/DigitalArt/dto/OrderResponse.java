package com.example.DigitalArt.dto;

import com.example.DigitalArt.Entity.OrderStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class OrderResponse {
    private Long id;
    private LocalDateTime orderDate;
    private OrderStatus status;
    private Long userId;
    private String userName;
    private Long artworkId;
    private String artworkTitle;
    private String artworkImageUrl;
    private double price;
    private String customerName;
    private String customerEmail;
    private String customerAddress;
    private String razorpayOrderId;
    private String razorpayPaymentId;
}
