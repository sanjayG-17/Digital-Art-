package com.example.DigitalArt.Controller;

import com.example.DigitalArt.Services.interfaces.ArtistService;
import com.example.DigitalArt.dto.ArtistProfileRequest;
import com.example.DigitalArt.dto.ArtistProfileResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/artists")
@RequiredArgsConstructor
public class ArtistController {

    private final ArtistService artistService;

    @PostMapping("/profile")
    public ResponseEntity<ArtistProfileResponse> createOrUpdateProfile(@RequestBody ArtistProfileRequest request) {
        return ResponseEntity.ok(artistService.createOrUpdateProfile(request));
    }

    @GetMapping("/profile/{userId}")
    public ResponseEntity<ArtistProfileResponse> getProfileByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(artistService.getProfileByUserId(userId));
    }

    @GetMapping("/profiles")
    public ResponseEntity<List<ArtistProfileResponse>> getAllArtistProfiles() {
        return ResponseEntity.ok(artistService.getAllArtistProfiles());
    }

    @GetMapping("/search")
    public ResponseEntity<List<ArtistProfileResponse>> searchArtists(@RequestParam String keyword) {
        return ResponseEntity.ok(artistService.searchArtists(keyword));
    }
}
