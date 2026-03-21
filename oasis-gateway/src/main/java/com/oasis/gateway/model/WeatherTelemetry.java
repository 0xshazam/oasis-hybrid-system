package com.oasis.gateway.model;

import java.time.LocalDateTime;

public record WeatherTelemetry(
        @com.fasterxml.jackson.annotation.JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        LocalDateTime dt,
        float t2m,                // Temperature
        float allskySfcSwDwn,    // Irradiance
        float rh2m,               // Humidity
        float ws10m,              // Wind Speed
        int hour,
        int month,
        String season,            // "winter", "spring", etc.
        boolean isWeekend,
        int dayOfWeek,            // 0-6
        Long locationId,          // FK to Location entity
        String locationName       // Human-readable name for logs & UI
) {}