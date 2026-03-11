package com.example.DigitalArt.Controller;

import com.example.DigitalArt.Services.interfaces.PaymentService;
import com.example.DigitalArt.dto.OrderResponse;
import com.example.DigitalArt.dto.PaymentOrderRequest;
import com.example.DigitalArt.dto.PaymentOrderResponse;
import com.example.DigitalArt.dto.PaymentVerifyRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final PaymentService paymentService;

    /**
     * Step 1: Frontend calls this to create a Razorpay order.
     * Returns Razorpay order ID + key + amount to launch the Razorpay checkout
     * popup.
     */
    @PostMapping("/create-order")
    public ResponseEntity<PaymentOrderResponse> createOrder(@RequestBody PaymentOrderRequest request) {
        PaymentOrderResponse response = paymentService.createRazorpayOrder(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Step 2: After Razorpay popup success, frontend sends payment IDs here for
     * signature verification.
     * If valid, the internal order status is updated to COMPLETED.
     */
    @PostMapping("/verify")
    public ResponseEntity<OrderResponse> verifyPayment(@RequestBody PaymentVerifyRequest request) {
        OrderResponse response = paymentService.verifyAndCompletePayment(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Webhook endpoint for Razorpay server-to-server event notifications.
     * Handles payment.captured, payment.failed events.
     */
    @PostMapping("/webhook")
    public ResponseEntity<Map<String, String>> handleWebhook(
            @RequestBody String payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        log.info("Razorpay webhook received. Signature: {}", signature);
        // For this simulated integration, we acknowledge all webhooks.
        // In production: verify signature using webhook secret before processing.
        return ResponseEntity.ok(Map.of("status", "received"));
    }
}
