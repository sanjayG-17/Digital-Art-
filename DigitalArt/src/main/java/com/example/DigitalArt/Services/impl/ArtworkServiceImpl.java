package com.example.DigitalArt.Services.impl;

import com.example.DigitalArt.Entity.Artwork;
import com.example.DigitalArt.Entity.ArtworkView;
import com.example.DigitalArt.Entity.User;
import com.example.DigitalArt.Repository.ArtworkRepository;
import com.example.DigitalArt.Repository.ArtworkViewRepository;
import com.example.DigitalArt.Repository.UserRepository;
import com.example.DigitalArt.Services.interfaces.ArtworkService;
import com.example.DigitalArt.dto.ArtworkRequest;
import com.example.DigitalArt.dto.ArtworkResponse;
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
public class ArtworkServiceImpl implements ArtworkService {

    private final ArtworkRepository artworkRepository;
    private final UserRepository userRepository;
    private final ArtworkViewRepository artworkViewRepository;

    @Override
    public ArtworkResponse addArtwork(ArtworkRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));

        Artwork artwork = Artwork.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .price(request.getPrice())
                .imageUrl(request.getImageUrl())
                .artType(request.getArtType())
                .user(user)
                .build();

        Artwork savedArtwork = artworkRepository.save(artwork);
        return mapToResponse(savedArtwork);
    }

    @Override
    public ArtworkResponse updateArtwork(Long id, ArtworkRequest request) {
        Artwork artwork = artworkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found with id: " + id));

        artwork.setTitle(request.getTitle());
        artwork.setDescription(request.getDescription());
        artwork.setPrice(request.getPrice());
        artwork.setImageUrl(request.getImageUrl());
        artwork.setArtType(request.getArtType());

        Artwork updatedArtwork = artworkRepository.save(artwork);
        return mapToResponse(updatedArtwork);
    }

    @Override
    public void deleteArtwork(Long id) {
        if (!artworkRepository.existsById(id)) {
            throw new ResourceNotFoundException("Artwork not found with id: " + id);
        }
        artworkRepository.deleteById(id);
    }

    @Override
    public List<ArtworkResponse> getAllArtworks() {
        return artworkRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ArtworkResponse getArtworkById(Long id) {
        Artwork artwork = artworkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found with id: " + id));
        return mapToResponse(artwork);
    }

    @Override
    public List<ArtworkResponse> getArtworksByUserId(Long userId) {
        return artworkRepository.findByUserId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ArtworkResponse> searchArtworks(String keyword) {
        return artworkRepository.findByTitleContaining(keyword).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ArtworkResponse likeArtwork(Long id) {
        Artwork artwork = artworkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found with id: " + id));

        artwork.setLikesCount((artwork.getLikesCount() == null ? 0 : artwork.getLikesCount()) + 1);
        Artwork updatedArtwork = artworkRepository.save(artwork);
        return mapToResponse(updatedArtwork);
    }

    @Override
    public ArtworkResponse recordView(Long id, Long userId) {
        Artwork artwork = artworkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found with id: " + id));

        if (userId != null) {
            // Check for unique view
            boolean alreadyViewed = artworkViewRepository.findByUserIdAndArtworkId(userId, id).isPresent();
            if (!alreadyViewed) {
                User user = userRepository.findById(userId)
                        .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

                ArtworkView view = ArtworkView.builder()
                        .user(user)
                        .artwork(artwork)
                        .build();
                artworkViewRepository.save(view);

                artwork.setViewCount((artwork.getViewCount() == null ? 0 : artwork.getViewCount()) + 1);
                artwork = artworkRepository.save(artwork);
            }
        } else {
            // Guest view - always increment viewCount (optional, but good for tracking)
            artwork.setViewCount((artwork.getViewCount() == null ? 0 : artwork.getViewCount()) + 1);
            artwork = artworkRepository.save(artwork);
        }

        return mapToResponse(artwork);
    }

    private ArtworkResponse mapToResponse(Artwork artwork) {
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
}
