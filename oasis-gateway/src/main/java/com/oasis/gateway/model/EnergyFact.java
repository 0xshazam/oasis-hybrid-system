package com.oasis.gateway.model;

import java.time.LocalDateTime;

public record EnergyFact(
        LocalDateTime dt,
        String type,              // "SOLAR_PV", "ELEC_DEMAND", "THERMAL_DEMAND"
        float value,              // The kW or kWh predicted
        String unit               // "kW" or "kWh"
) {}