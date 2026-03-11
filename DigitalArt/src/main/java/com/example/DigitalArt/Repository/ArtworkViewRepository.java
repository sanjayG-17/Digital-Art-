package com.example.DigitalArt.Repository;

import com.example.DigitalArt.Entity.ArtworkView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ArtworkViewRepository extends JpaRepository<ArtworkView, Long> {
    Optional<ArtworkView> findByUserIdAndArtworkId(Long userId, Long artworkId);
}
