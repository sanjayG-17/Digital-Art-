package com.example.DigitalArt.Repository;

import com.example.DigitalArt.Entity.Artwork;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ArtworkRepository extends JpaRepository<Artwork, Long> {
    List<Artwork> findByTitleContaining(String keyword);

    List<Artwork> findByUserId(Long userId);
}
