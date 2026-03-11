package com.example.DigitalArt.Entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "artist_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArtistProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String bio;

    private String specialties;

    private String portfolioUrl;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}
