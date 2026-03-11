package com.example.DigitalArt.Repository;

import com.example.DigitalArt.Entity.CustomRequest;
import com.example.DigitalArt.Entity.CustomRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomRequestRepository extends JpaRepository<CustomRequest, Long> {
    List<CustomRequest> findByArtistId(Long artistId);

    List<CustomRequest> findByUserId(Long userId);

    List<CustomRequest> findByStatus(CustomRequestStatus status);
}
