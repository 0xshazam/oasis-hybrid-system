package com.oasis.gateway.dto;

/**
 * Forecast data transfer object for 24-hour predictions
 * Represents energy predictions at a specific timestamp
 */
public record ForecastDTO(
        String timestamp,       // ISO 8601 format (e.g., "2023-01-01T14:00:00")
        double solarKwh,        // Solar production in kWh
        double electricalKw,    // Electrical demand in kW
        double thermalKw        // Thermal demand in kW
) {}
