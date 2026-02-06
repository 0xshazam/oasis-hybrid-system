package com.oasis.gateway.dto;

public record KPIMetricsDTO(
        double solarYield,
        double elecDemand,
        double thermDemand,
        String unit
) {}
