package com.example.DigitalArt.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class ArtistDashboardResponse {
    private double totalEarnings;
    private int activeOrdersCount;
    private int totalArtworks;
    private Long totalLikes;
    private Long totalViews;
    private List<ArtworkResponse> recentArtworks;
    private List<CustomRequestResponse> pendingRequests;
}
