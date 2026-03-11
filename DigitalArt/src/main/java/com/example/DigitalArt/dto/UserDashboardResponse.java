package com.example.DigitalArt.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class UserDashboardResponse {
    private double totalSpent;
    private int activeOrdersCount;
    private List<OrderResponse> orders;
    private List<CustomRequestResponse> customRequests;
}
