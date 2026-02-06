package com.oasis.gateway.dto;

import com.oasis.gateway.model.PredictedEnergyFact;

import java.util.List;

public record DashboardPayload(
        KPIMetricsDTO latestMetrics,
        List<PredictedEnergyFact> history,
        SystemStatusDTO systemStatus
) {}
