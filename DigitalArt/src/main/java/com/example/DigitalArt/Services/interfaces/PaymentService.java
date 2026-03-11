package com.example.DigitalArt.Services.interfaces;

import com.example.DigitalArt.dto.PaymentOrderRequest;
import com.example.DigitalArt.dto.PaymentOrderResponse;
import com.example.DigitalArt.dto.PaymentVerifyRequest;
import com.example.DigitalArt.dto.OrderResponse;

public interface PaymentService {
    /**
     * Creates a Razorpay order for the given internal order.
     * Returns the Razorpay order details to send to the frontend checkout popup.
     */
    PaymentOrderResponse createRazorpayOrder(PaymentOrderRequest request);

    /**
     * Verifies the Razorpay payment signature and marks the internal order as
     * COMPLETED.
     */
    OrderResponse verifyAndCompletePayment(PaymentVerifyRequest request);
}
