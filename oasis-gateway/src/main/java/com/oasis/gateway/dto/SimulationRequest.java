package com.oasis.gateway.dto;

/**
 * Input parameters for a Digital Twin simulation scenario.
 * The user provides these values manually via the UI sliders.
 */
public record SimulationRequest(
        float ambientTemp,   // °C
        float irradiance,    // W/m²
        float humidity,      // %
        float windSpeed,     // m/s
        int   hour,          // 0-23
        int   month,         // 1-12
        String season,       // winter | spring | summer | autumn
        String dayType,     // weekday | weekend
        float soc,
        float tCore,
        float tShell
) {}
