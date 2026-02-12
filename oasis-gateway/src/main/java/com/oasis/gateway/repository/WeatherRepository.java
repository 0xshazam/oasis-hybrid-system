package com.oasis.gateway.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.oasis.gateway.model.WeatherTelemetryEntity;

import java.util.Optional;

/**
 * Repository for weather telemetry data
 */
@Repository
public interface WeatherRepository extends JpaRepository<WeatherTelemetryEntity, Long> {
    
    /**
     * Find the most recent weather telemetry record
     * @return Optional containing the latest weather data
     */
    Optional<WeatherTelemetryEntity> findTopByOrderByDtDesc();
}
