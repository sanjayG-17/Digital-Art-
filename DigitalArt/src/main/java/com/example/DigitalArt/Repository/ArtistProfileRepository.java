package com.example.DigitalArt.Repository;

import com.example.DigitalArt.Entity.ArtistProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ArtistProfileRepository extends JpaRepository<ArtistProfile, Long> {
    List<ArtistProfile> findByUser_NameContainingIgnoreCaseOrBioContainingIgnoreCase(String name, String bio);
}
