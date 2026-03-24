package com.oasis.gateway.dto;

/**
 * Plain DTO for the Agent's decision — used instead of the raw protobuf
 * AgentActionResponse so Jackson can serialize it to JSON properly.
 */
public record AgentActionDto(
        double flowBatt,          // kW (negative = discharge)
        double resistorSwitch,    // % (0-100)
        double valvePct,          // % (0-100)
        String explanation        // Human-readable rationale from Mistral
) {}
