package com.example.DigitalArt.Services.impl;

import com.example.DigitalArt.Entity.ArtistProfile;
import com.example.DigitalArt.Entity.User;
import com.example.DigitalArt.Repository.ArtistProfileRepository;
import com.example.DigitalArt.Repository.UserRepository;
import com.example.DigitalArt.Services.interfaces.ArtistService;
import com.example.DigitalArt.dto.ArtistProfileRequest;
import com.example.DigitalArt.dto.ArtistProfileResponse;
import com.example.DigitalArt.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class ArtistServiceImpl implements ArtistService {

    private final ArtistProfileRepository artistProfileRepository;
    private final UserRepository userRepository;

    @Override
    public ArtistProfileResponse createOrUpdateProfile(ArtistProfileRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));

        ArtistProfile profile = user.getArtistProfile();
        if (profile == null) {
            profile = ArtistProfile.builder()
                    .user(user)
                    .build();
        }

        profile.setBio(request.getBio());
        profile.setSpecialties(request.getSpecialties());
        profile.setPortfolioUrl(request.getPortfolioUrl());

        ArtistProfile savedProfile = artistProfileRepository.save(profile);
        return mapToResponse(savedProfile);
    }

    @Override
    public ArtistProfileResponse getProfileByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (user.getArtistProfile() == null) {
            throw new ResourceNotFoundException("Artist profile not found for user id: " + userId);
        }

        return mapToResponse(user.getArtistProfile());
    }

    @Override
    public List<ArtistProfileResponse> getAllArtistProfiles() {
        return artistProfileRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ArtistProfileResponse> searchArtists(String keyword) {
        return artistProfileRepository.findByUser_NameContainingIgnoreCaseOrBioContainingIgnoreCase(keyword, keyword)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private ArtistProfileResponse mapToResponse(ArtistProfile profile) {
        return new ArtistProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getUser().getName(),
                profile.getBio(),
                profile.getSpecialties(),
                profile.getPortfolioUrl());
    }
}
