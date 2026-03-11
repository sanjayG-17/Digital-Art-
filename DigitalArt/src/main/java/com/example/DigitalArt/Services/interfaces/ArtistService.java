package com.example.DigitalArt.Services.interfaces;

import com.example.DigitalArt.dto.ArtistProfileRequest;
import com.example.DigitalArt.dto.ArtistProfileResponse;
import java.util.List;

public interface ArtistService {
    ArtistProfileResponse createOrUpdateProfile(ArtistProfileRequest request);

    ArtistProfileResponse getProfileByUserId(Long userId);

    List<ArtistProfileResponse> getAllArtistProfiles();

    List<ArtistProfileResponse> searchArtists(String keyword);
}
