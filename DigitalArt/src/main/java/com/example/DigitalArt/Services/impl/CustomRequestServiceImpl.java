package com.example.DigitalArt.Services.impl;

import com.example.DigitalArt.Entity.CustomRequest;
import com.example.DigitalArt.Entity.CustomRequestStatus;
import com.example.DigitalArt.Entity.User;
import com.example.DigitalArt.Repository.CustomRequestRepository;
import com.example.DigitalArt.Repository.UserRepository;
import com.example.DigitalArt.Services.interfaces.CustomRequestService;
import com.example.DigitalArt.dto.CustomRequestRequest;
import com.example.DigitalArt.dto.CustomRequestResponse;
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
public class CustomRequestServiceImpl implements CustomRequestService {

    private final CustomRequestRepository customRequestRepository;
    private final UserRepository userRepository;

    @Override
    public CustomRequestResponse createRequest(CustomRequestRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));

        User artist = null;
        if (request.getArtistId() != null) {
            artist = userRepository.findById(request.getArtistId())
                    .orElseThrow(
                            () -> new ResourceNotFoundException("Artist not found with id: " + request.getArtistId()));
        }

        CustomRequest customRequest = CustomRequest.builder()
                .description(request.getDescription())
                .budget(request.getBudget())
                .user(user)
                .artist(artist)
                .status(CustomRequestStatus.OPEN)
                .artType(request.getArtType() != null
                        ? com.example.DigitalArt.Entity.ArtType.valueOf(request.getArtType())
                        : null)
                .build();

        CustomRequest savedRequest = customRequestRepository.save(customRequest);
        return mapToResponse(savedRequest);
    }

    @Override
    public List<CustomRequestResponse> getAllRequests() {
        return customRequestRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<CustomRequestResponse> getRequestsByArtist(Long artistId) {
        return customRequestRepository.findByArtistId(artistId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<CustomRequestResponse> getRequestsByUser(Long userId) {
        return customRequestRepository.findByUserId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<CustomRequestResponse> getRequestsByStatus(CustomRequestStatus status) {
        return customRequestRepository.findByStatus(status).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public CustomRequestResponse updateRequestStatus(Long id, CustomRequestStatus status, String reason) {
        if (id == null) {
            throw new IllegalArgumentException("ID cannot be null");
        }
        CustomRequest customRequest = customRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Custom request not found with id: " + id));

        customRequest.setStatus(status);
        if (status == CustomRequestStatus.REJECTED && reason != null) {
            customRequest.setDeclineReason(reason);
        }
        CustomRequest updatedRequest = customRequestRepository.save(customRequest);
        return mapToResponse(updatedRequest);
    }

    private CustomRequestResponse mapToResponse(CustomRequest request) {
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
