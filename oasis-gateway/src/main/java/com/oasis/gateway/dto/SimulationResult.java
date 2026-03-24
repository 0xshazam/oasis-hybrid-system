package com.oasis.gateway.dto;

/**
 * Output of a Digital Twin simulation run.
 * Contains both the input parameters echoed back and the AI-predicted values.
 */
public record SimulationResult(
        SimulationRequest inputs,
        double solarPredictionKwh,    // from Solar model
        double electricalDemandKw,    // from Elec Village model
        double thermalDemandKw,       // from Thermal Village model
        double systemEfficiencyPct,   // (solar / total_demand) * 100
        AgentActionDto agentAction    // from RL Agent + Mistral (plain DTO)
) {}
