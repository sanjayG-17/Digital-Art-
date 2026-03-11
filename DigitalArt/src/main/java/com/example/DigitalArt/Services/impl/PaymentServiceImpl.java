package com.example.DigitalArt.Services.impl;

import com.example.DigitalArt.Entity.Order;
import com.example.DigitalArt.Entity.OrderStatus;
import com.example.DigitalArt.Repository.OrderRepository;
import com.example.DigitalArt.Services.interfaces.PaymentService;
import com.example.DigitalArt.dto.OrderResponse;
import com.example.DigitalArt.dto.PaymentOrderRequest;
import com.example.DigitalArt.dto.PaymentOrderResponse;
import com.example.DigitalArt.dto.PaymentVerifyRequest;
import com.example.DigitalArt.exception.BadRequestException;
import com.example.DigitalArt.exception.ResourceNotFoundException;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
@Slf4j
@SuppressWarnings("null")
public class PaymentServiceImpl implements PaymentService {

    private final OrderRepository orderRepository;
    private final RazorpayClient razorpayClient;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Override
    public PaymentOrderResponse createRazorpayOrder(PaymentOrderRequest request) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + request.getOrderId()));

        if (order.getStatus() == OrderStatus.COMPLETED) {
            throw new BadRequestException("Order is already paid.");
        }

        String currency = (request.getCurrency() != null && !request.getCurrency().isBlank())
                ? request.getCurrency()
                : "INR";

        // Razorpay amount is in smallest currency unit (paise for INR)
        long amountInPaise = (long) (order.getArtwork().getPrice() * 100);

        try {
            JSONObject orderOptions = new JSONObject();
            orderOptions.put("amount", amountInPaise);
            orderOptions.put("currency", currency);
            orderOptions.put("receipt", "order_rcpt_" + order.getId());

            JSONObject notes = new JSONObject();
            notes.put("artworkId", order.getArtwork().getId());
            notes.put("artworkTitle", order.getArtwork().getTitle());
            notes.put("customerName", order.getCustomerName());
            notes.put("internalOrderId", order.getId());
            orderOptions.put("notes", notes);

            com.razorpay.Order razorpayOrder = razorpayClient.orders.create(orderOptions);

            log.info("Razorpay order created: {} for internal order: {}", razorpayOrder.get("id"), order.getId());

            PaymentOrderResponse response = new PaymentOrderResponse();
            response.setRazorpayOrderId(razorpayOrder.get("id"));
            response.setCurrency(currency);
            response.setAmount(amountInPaise);
            response.setKeyId(razorpayKeyId);
            response.setInternalOrderId(order.getId());
            response.setArtworkTitle(order.getArtwork().getTitle());
            response.setCustomerName(order.getCustomerName());
            response.setCustomerEmail(order.getCustomerEmail());
            return response;

        } catch (RazorpayException e) {
            log.error("Error creating Razorpay order: {}", e.getMessage(), e);
            throw new BadRequestException("Failed to create payment order: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public OrderResponse verifyAndCompletePayment(PaymentVerifyRequest request) {
        // Verify HMAC-SHA256 signature
        String generatedSignature = hmacSha256(
                request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId(),
                razorpayKeySecret);

        if (!generatedSignature.equals(request.getRazorpaySignature())) {
            log.warn("Payment signature mismatch for order: {}", request.getInternalOrderId());
            throw new BadRequestException("Payment verification failed: Invalid signature.");
        }

        Order order = orderRepository.findById(request.getInternalOrderId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order not found with id: " + request.getInternalOrderId()));

        order.setStatus(OrderStatus.COMPLETED);
        order.setRazorpayOrderId(request.getRazorpayOrderId());
        order.setRazorpayPaymentId(request.getRazorpayPaymentId());
        Order savedOrder = orderRepository.save(order);

        log.info("Payment verified and completed for internal order: {}, razorpay payment: {}",
                order.getId(), request.getRazorpayPaymentId());

        return mapToOrderResponse(savedOrder);
    }

    private String hmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            // Convert to hex
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1)
                    hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("Failed to compute HMAC-SHA256", e);
        }
    }

    private OrderResponse mapToOrderResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setOrderDate(order.getOrderDate());
        response.setStatus(order.getStatus());
        response.setUserId(order.getUser().getId());
        response.setUserName(order.getUser().getName());
        response.setArtworkId(order.getArtwork().getId());
        response.setArtworkTitle(order.getArtwork().getTitle());
        response.setArtworkImageUrl(order.getArtwork().getImageUrl());
        response.setPrice(order.getArtwork().getPrice());
        response.setCustomerName(order.getCustomerName());
        response.setCustomerEmail(order.getCustomerEmail());
        response.setCustomerAddress(order.getCustomerAddress());
        return response;
    }
}
