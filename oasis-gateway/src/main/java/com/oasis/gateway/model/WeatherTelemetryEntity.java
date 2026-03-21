package com.oasis.gateway.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * JPA Entity for persisting weather telemetry data
 * Maps to the weather_telemetry table
 */
@Entity
@Table(name = "weather_telemetry")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WeatherTelemetryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Timestamp of the weather observation
     */
    @Column(nullable = false)
    private LocalDateTime dt;

    /**
     * FK to the Location entity this telemetry belongs to
     */
    @Column(name = "location_id")
    private Long locationId;

    /**
     * Temperature in °C (T2M from CSV)
     */
    @Column(name = "temperature")
    private float t2m;

    /**
     * Solar irradiance in W/m² (ALLSKY_SFC_SW_DWN from CSV)
     */
    @Column(name = "irradiance")
    private float allskySfcSwDwn;

    /**
     * Relative humidity in % (RH2M from CSV)
     */
    @Column(name = "humidity")
    private float rh2m;

    /**
     * Wind speed in m/s (WS10M from CSV)
     */
    @Column(name = "wind_speed")
    private float ws10m;

    /**
     * Hour of the day (0-23)
     */
    private int hour;

    /**
     * Month (1-12)
     */
    private int month;

    /**
     * Season (winter, spring, summer, autumn)
     */
    private String season;

    /**
     * Weekend flag
     */
    @Column(name = "is_weekend")
    private boolean isWeekend;

    /**
     * Day of week (0-6)
     */
    @Column(name = "day_of_week")
    private int dayOfWeek;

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
