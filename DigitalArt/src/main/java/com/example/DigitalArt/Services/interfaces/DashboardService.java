package com.example.DigitalArt.Services.interfaces;

import com.example.DigitalArt.dto.ArtistDashboardResponse;
import com.example.DigitalArt.dto.UserDashboardResponse;

public interface DashboardService {
    ArtistDashboardResponse getArtistDashboard(Long artistId);

    UserDashboardResponse getUserDashboard(Long userId);
}
