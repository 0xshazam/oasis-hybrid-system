package com.oasis.gateway.dto;

/**
 * Complete response for /api/dashboard/current endpoint
 * Combines KPIs, weather, and system status
 */
public record DashboardCurrentResponse(
        KPIMetricsDTO kpis,
        WeatherDTO weather,
        SystemStatusDTO systemStatus
) {}
