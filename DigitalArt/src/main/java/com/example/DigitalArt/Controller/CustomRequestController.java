package com.example.DigitalArt.Controller;

import com.example.DigitalArt.Entity.CustomRequestStatus;
import com.example.DigitalArt.Services.interfaces.CustomRequestService;
import com.example.DigitalArt.dto.CustomRequestRequest;
import com.example.DigitalArt.dto.CustomRequestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/custom-requests")
@RequiredArgsConstructor
public class CustomRequestController {

    private final CustomRequestService customRequestService;

    @PostMapping
    public ResponseEntity<CustomRequestResponse> createRequest(@RequestBody CustomRequestRequest request) {
        return new ResponseEntity<>(customRequestService.createRequest(request), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<CustomRequestResponse>> getAllRequests() {
        return ResponseEntity.ok(customRequestService.getAllRequests());
    }

    @GetMapping("/artist/{artistId}")
    public ResponseEntity<List<CustomRequestResponse>> getRequestsByArtist(@PathVariable Long artistId) {
        return ResponseEntity.ok(customRequestService.getRequestsByArtist(artistId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<CustomRequestResponse>> getRequestsByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(customRequestService.getRequestsByUser(userId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<CustomRequestResponse>> getRequestsByStatus(@PathVariable CustomRequestStatus status) {
        return ResponseEntity.ok(customRequestService.getRequestsByStatus(status));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<CustomRequestResponse> updateRequestStatus(@PathVariable Long id,
            @RequestParam CustomRequestStatus status,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(customRequestService.updateRequestStatus(id, status, reason));
    }
}
