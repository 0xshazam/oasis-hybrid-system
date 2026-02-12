package com.oasis.gateway.dto;

public record KPIMetricsDTO(
        double solarProduction,      // Renamed from solarYield
        double electricalDemand,     // Renamed from elecDemand
        double thermalDemand,        // kW
        double efficiency            // Calculated: (production / total_demand) * 100
) {}
