package com.oasis.gateway.dto;

/**
 * Complete response for /api/dashboard/current endpoint
 * Combines KPIs, weather, system status, and active location context
 */
public record DashboardCurrentResponse(
        KPIMetricsDTO kpis,
        WeatherDTO weather,
        SystemStatusDTO systemStatus,
        ActiveLocationDTO activeLocation  // which location is currently being monitored
) {}

