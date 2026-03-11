package com.example.DigitalArt.Entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "artwork_views", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "user_id", "artwork_id" })
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArtworkView {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "artwork_id", nullable = false)
    private Artwork artwork;

    private LocalDateTime viewDate;

    @PrePersist
    protected void onCreate() {
        viewDate = LocalDateTime.now();
    }
}
