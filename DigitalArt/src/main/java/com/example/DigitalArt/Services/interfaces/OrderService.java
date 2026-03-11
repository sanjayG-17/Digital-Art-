package com.example.DigitalArt.Services.interfaces;

import com.example.DigitalArt.Entity.OrderStatus;
import com.example.DigitalArt.dto.OrderRequest;
import com.example.DigitalArt.dto.OrderResponse;

import java.util.List;

public interface OrderService {
    OrderResponse createOrder(OrderRequest request);

    List<OrderResponse> getAllOrders();

    OrderResponse getOrderById(Long id);

    List<OrderResponse> getOrdersByUserId(Long userId);

    List<OrderResponse> getOrdersByStatus(OrderStatus status);

    OrderResponse updateOrderStatus(Long id, OrderStatus status);
}
