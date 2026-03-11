package com.example.DigitalArt.Services.impl;

import com.example.DigitalArt.Entity.*;
import com.example.DigitalArt.Repository.*;
import com.example.DigitalArt.Services.interfaces.DashboardService;
import com.example.DigitalArt.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DashboardServiceImpl implements DashboardService {

    private final ArtworkRepository artworkRepository;
    private final OrderRepository orderRepository;
    private final CustomRequestRepository customRequestRepository;

    @Override
    public ArtistDashboardResponse getArtistDashboard(Long artistId) {
        List<Artwork> artworks = artworkRepository.findByUserId(artistId);
        List<Order> artistOrders = orderRepository.findByArtwork_User_Id(artistId);
        List<CustomRequest> customRequests = customRequestRepository.findByArtistId(artistId)
                .stream()
                .filter(r -> r.getStatus() == CustomRequestStatus.OPEN || r.getStatus() == CustomRequestStatus.ACCEPTED)
                .collect(Collectors.toList());

        double totalEarnings = artistOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                .mapToDouble(o -> o.getArtwork().getPrice())
                .sum();

        int activeOrdersCount = (int) artistOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.PENDING || o.getStatus() == OrderStatus.ACCEPTED)
                .count();

        Long totalLikes = artworks.stream().mapToLong(a -> a.getLikesCount() != null ? a.getLikesCount() : 0L).sum();
        Long totalViews = artworks.stream().mapToLong(a -> a.getViewCount() != null ? a.getViewCount() : 0L).sum();

        return ArtistDashboardResponse.builder()
                .totalEarnings(totalEarnings)
                .activeOrdersCount(activeOrdersCount)
                .totalArtworks(artworks.size())
                .totalLikes(totalLikes)
                .totalViews(totalViews)
                .recentArtworks(artworks.stream().limit(5).map(this::mapArtworkToResponse).collect(Collectors.toList()))
                .pendingRequests(customRequests.stream().map(this::mapRequestToResponse).collect(Collectors.toList()))
                .build();
    }

    @Override
    public UserDashboardResponse getUserDashboard(Long userId) {
        List<Order> orders = orderRepository.findByUserId(userId);
        List<CustomRequest> requests = customRequestRepository.findByUserId(userId);

        double totalSpent = orders.stream()
                .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                .mapToDouble(o -> o.getArtwork().getPrice())
                .sum();

        int activeOrdersCount = (int) orders.stream()
                .filter(o -> o.getStatus() == OrderStatus.PENDING || o.getStatus() == OrderStatus.ACCEPTED)
                .count();

        return UserDashboardResponse.builder()
                .totalSpent(totalSpent)
                .activeOrdersCount(activeOrdersCount)
                .orders(orders.stream().map(this::mapOrderToResponse).collect(Collectors.toList()))
                .customRequests(requests.stream().map(this::mapRequestToResponse).collect(Collectors.toList()))
                .build();
    }

    private ArtworkResponse mapArtworkToResponse(Artwork artwork) {
        ArtworkResponse response = new ArtworkResponse();
        response.setId(artwork.getId());
        response.setTitle(artwork.getTitle());
        response.setDescription(artwork.getDescription());
        response.setPrice(artwork.getPrice());
        response.setImageUrl(artwork.getImageUrl());
        response.setArtType(artwork.getArtType());
        response.setCreatedAt(artwork.getCreatedAt());
        response.setUserId(artwork.getUser().getId());
        response.setUserName(artwork.getUser().getName());
        response.setLikesCount(artwork.getLikesCount() != null ? artwork.getLikesCount() : 0L);
        response.setViewCount(artwork.getViewCount() != null ? artwork.getViewCount() : 0L);
        return response;
    }

    private OrderResponse mapOrderToResponse(Order order) {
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
        response.setRazorpayOrderId(order.getRazorpayOrderId());
        response.setRazorpayPaymentId(order.getRazorpayPaymentId());
        return response;
    }

    private CustomRequestResponse mapRequestToResponse(CustomRequest request) {
        CustomRequestResponse response = new CustomRequestResponse();
        response.setId(request.getId());
        response.setDescription(request.getDescription());
        response.setBudget(request.getBudget());
        response.setStatus(request.getStatus());
        response.setUserId(request.getUser().getId());
        response.setUserName(request.getUser().getName());
        if (request.getArtist() != null) {
            response.setArtistId(request.getArtist().getId());
            response.setArtistName(request.getArtist().getName());
        }
        if (request.getArtType() != null) {
            response.setArtType(request.getArtType().name());
        }
        response.setDeclineReason(request.getDeclineReason());
        response.setCreatedAt(request.getCreatedAt());
        return response;
    }
}
