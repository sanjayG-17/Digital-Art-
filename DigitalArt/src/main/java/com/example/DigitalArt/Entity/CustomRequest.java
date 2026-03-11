package com.example.DigitalArt.Entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "custom_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String description;

    private double budget;

    @Enumerated(EnumType.STRING)
    private ArtType artType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CustomRequestStatus status;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user; // Customer

    @ManyToOne
    @JoinColumn(name = "artist_id")
    private User artist; // Assigned Artist

    private String declineReason;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) {
            status = CustomRequestStatus.OPEN;
        }
    }
}
