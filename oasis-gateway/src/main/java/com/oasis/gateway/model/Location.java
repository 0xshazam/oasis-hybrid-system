package com.oasis.gateway.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

/**
 * JPA Entity representing a monitored geographic location in Morocco.
 * The system will poll Open-Meteo for each active location and run AI inference on the result.
 */
@Entity
@Table(name = "locations")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Location {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Human-readable name (e.g. "Ouarzazate", "Errachidia")
     */
    @Column(nullable = false, unique = true)
    private String name;

    /**
     * Geographic latitude (decimal degrees)
     */
    @Column(nullable = false)
    private double latitude;

    /**
     * Geographic longitude (decimal degrees)
     */
    @Column(nullable = false)
    private double longitude;

    /**
     * Only active locations are polled by the weather API scheduler
     */
    @Builder.Default
    @Column(nullable = false)
    private boolean active = true;

    /**
     * Record insertion timestamp
     */
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
