package com.example.DigitalArt.Controller;

import com.example.DigitalArt.Services.interfaces.DashboardService;
import com.example.DigitalArt.dto.ArtistDashboardResponse;
import com.example.DigitalArt.dto.UserDashboardResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/artist/{id}")
    public ResponseEntity<ArtistDashboardResponse> getArtistDashboard(@PathVariable Long id) {
        return ResponseEntity.ok(dashboardService.getArtistDashboard(id));
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<UserDashboardResponse> getUserDashboard(@PathVariable Long id) {
        return ResponseEntity.ok(dashboardService.getUserDashboard(id));
    }
}
