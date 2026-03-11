package com.example.DigitalArt.Services.interfaces;

import com.example.DigitalArt.Entity.CustomRequestStatus;
import com.example.DigitalArt.dto.CustomRequestRequest;
import com.example.DigitalArt.dto.CustomRequestResponse;

import java.util.List;

public interface CustomRequestService {
    CustomRequestResponse createRequest(CustomRequestRequest request);

    List<CustomRequestResponse> getAllRequests();

    List<CustomRequestResponse> getRequestsByArtist(Long artistId);

    List<CustomRequestResponse> getRequestsByUser(Long userId);

    List<CustomRequestResponse> getRequestsByStatus(CustomRequestStatus status);

    CustomRequestResponse updateRequestStatus(Long id, CustomRequestStatus status, String reason);
}
