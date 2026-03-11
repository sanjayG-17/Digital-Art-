package com.example.DigitalArt.Controller;

import com.example.DigitalArt.Services.interfaces.ArtworkService;
import com.example.DigitalArt.dto.ArtworkRequest;
import com.example.DigitalArt.dto.ArtworkResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

@RestController
@RequestMapping("/api/artworks")
@RequiredArgsConstructor
public class ArtworkController {

    private final ArtworkService artworkService;

    @PostMapping
    public ResponseEntity<ArtworkResponse> addArtwork(@RequestBody ArtworkRequest request) {
        return new ResponseEntity<>(artworkService.addArtwork(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ArtworkResponse> updateArtwork(@PathVariable Long id, @RequestBody ArtworkRequest request) {
        return ResponseEntity.ok(artworkService.updateArtwork(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteArtwork(@PathVariable Long id) {
        artworkService.deleteArtwork(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<ArtworkResponse>> getAllArtworks() {
        return ResponseEntity.ok(artworkService.getAllArtworks());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ArtworkResponse> getArtworkById(@PathVariable Long id) {
        return ResponseEntity.ok(artworkService.getArtworkById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ArtworkResponse>> getArtworksByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(artworkService.getArtworksByUserId(userId));
    }

    @GetMapping("/search")
    public ResponseEntity<List<ArtworkResponse>> searchArtworks(@RequestParam String keyword) {
        return ResponseEntity.ok(artworkService.searchArtworks(keyword));
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<ArtworkResponse> likeArtwork(@PathVariable Long id) {
        return ResponseEntity.ok(artworkService.likeArtwork(id));
    }

    @PostMapping("/{id}/view")
    public ResponseEntity<ArtworkResponse> recordView(@PathVariable Long id,
            @RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(artworkService.recordView(id, userId));
    }

    /**
     * Proxy download endpoint — handles both data URIs (base64) and remote HTTP
     * image URLs.
     * - data: URIs are decoded from base64 directly.
     * - http/https: URLs are fetched server-side to avoid browser CORS
     * restrictions.
     */
    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> downloadArtwork(@PathVariable Long id) {
        ArtworkResponse artwork = artworkService.getArtworkById(id);
        String imageUrl = artwork.getImageUrl();
        String safeTitle = artwork.getTitle().replaceAll("[^a-zA-Z0-9_\\-]", "_");

        try {
            byte[] imageBytes;
            String mimeType;

            if (imageUrl != null && imageUrl.startsWith("data:")) {
                // Handle base64 data URI: data:image/png;base64,<data>
                String[] parts = imageUrl.split(",", 2);
                String meta = parts[0]; // e.g. "data:image/png;base64"
                mimeType = meta.substring(5, meta.indexOf(';')); // extract "image/png"
                imageBytes = java.util.Base64.getDecoder().decode(parts[1].trim());
            } else {
                // Handle remote HTTP/HTTPS URL
                HttpClient client = HttpClient.newBuilder()
                        .followRedirects(HttpClient.Redirect.ALWAYS)
                        .build();
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(imageUrl))
                        .header("User-Agent", "Mozilla/5.0")
                        .GET()
                        .build();
                HttpResponse<byte[]> response = client.send(request, HttpResponse.BodyHandlers.ofByteArray());
                if (response.statusCode() != 200) {
                    return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                            .body(("Failed to fetch image: HTTP " + response.statusCode()).getBytes());
                }
                String contentType = response.headers().firstValue("content-type").orElse("image/jpeg");
                mimeType = contentType.split(";")[0].trim();
                imageBytes = response.body();
            }

            String ext = switch (mimeType) {
                case "image/webp" -> "webp";
                case "image/png" -> "png";
                case "image/gif" -> "gif";
                case "image/avif" -> "avif";
                default -> "jpg";
            };

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType(mimeType));
            headers.set(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"" + safeTitle + "." + ext + "\"");
            headers.setContentLength(imageBytes.length);

            return new ResponseEntity<>(imageBytes, headers, HttpStatus.OK);

        } catch (IOException | InterruptedException e) {
            Thread.currentThread().interrupt();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
