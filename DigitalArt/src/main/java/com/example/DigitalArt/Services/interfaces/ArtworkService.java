package com.example.DigitalArt.Services.interfaces;

import com.example.DigitalArt.dto.ArtworkRequest;
import com.example.DigitalArt.dto.ArtworkResponse;

import java.util.List;

public interface ArtworkService {
    ArtworkResponse addArtwork(ArtworkRequest request);

    ArtworkResponse updateArtwork(Long id, ArtworkRequest request);

    void deleteArtwork(Long id);

    List<ArtworkResponse> getAllArtworks();

    ArtworkResponse getArtworkById(Long id);

    List<ArtworkResponse> getArtworksByUserId(Long userId);

    List<ArtworkResponse> searchArtworks(String keyword);

    ArtworkResponse likeArtwork(Long id);

    ArtworkResponse recordView(Long id, Long userId);
}
