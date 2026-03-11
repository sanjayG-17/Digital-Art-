package com.example.DigitalArt.Controller;

import com.example.DigitalArt.Entity.ArtType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/art-types")
public class ArtTypeController {

    @GetMapping
    public ResponseEntity<List<ArtType>> getAllArtTypes() {
        return ResponseEntity.ok(Arrays.asList(ArtType.values()));
    }
}
