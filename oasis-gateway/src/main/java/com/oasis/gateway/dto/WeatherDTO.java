package com.oasis.gateway.dto;

/**
 * Weather data transfer object for dashboard
 * Maps WeatherTelemetry fields to frontend-friendly names
 */
public record WeatherDTO(
        double temperature,     // T2M - Temperature in °C
        double irradiance,      // ALLSKY_SFC_SW_DWN - Solar irradiance in W/m²
        double humidity,        // RH2M - Relative humidity in %
        double windSpeed        // WS10M - Wind speed in m/s
) {}
