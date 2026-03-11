package com.example.DigitalArt.Services.impl;

import com.example.DigitalArt.Entity.Artwork;
import com.example.DigitalArt.Entity.Order;
import com.example.DigitalArt.Entity.OrderStatus;
import com.example.DigitalArt.Entity.User;
import com.example.DigitalArt.Repository.ArtworkRepository;
import com.example.DigitalArt.Repository.OrderRepository;
import com.example.DigitalArt.Repository.UserRepository;
import com.example.DigitalArt.Services.interfaces.OrderService;
import com.example.DigitalArt.dto.OrderRequest;
import com.example.DigitalArt.dto.OrderResponse;
import com.example.DigitalArt.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@SuppressWarnings("null")
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ArtworkRepository artworkRepository;

    @Override
    public OrderResponse createOrder(OrderRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));

        Artwork artwork = artworkRepository.findById(request.getArtworkId())
                .orElseThrow(
                        () -> new ResourceNotFoundException("Artwork not found with id: " + request.getArtworkId()));

        Order order = Order.builder()
                .user(user)
                .artwork(artwork)
                .status(OrderStatus.PENDING)
                .customerName(request.getCustomerName())
                .customerEmail(request.getCustomerEmail())
                .customerAddress(request.getCustomerAddress())
                .build();

        Order savedOrder = orderRepository.save(order);
        return mapToResponse(savedOrder);
    }

    @Override
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        return mapToResponse(order);
    }

    @Override
    public List<OrderResponse> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getOrdersByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public OrderResponse updateOrderStatus(Long id, OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        order.setStatus(status);
        Order updatedOrder = orderRepository.save(order);
        return mapToResponse(updatedOrder);
    }

    private OrderResponse mapToResponse(Order order) {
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
        response.setRazorpayOrderId(order.getRazorpayOrderId());
        response.setRazorpayPaymentId(order.getRazorpayPaymentId());
        return response;
    }
}
