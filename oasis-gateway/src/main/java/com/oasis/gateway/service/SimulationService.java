package com.oasis.gateway.service;

import com.oasis.gateway.dto.SimulationRequest;
import com.oasis.gateway.dto.SimulationResult;
import com.oasis.gateway.grpc.ModelClient;
import com.oasis.gateway.model.WeatherTelemetry;
import com.oasis.grpc.DemandResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

/**
 * Stateless service that runs a Digital Twin simulation.
 * It bypasses Kafka entirely — it builds a synthetic WeatherTelemetry record
 * from the user-provided scenario parameters and calls the gRPC models directly.
 * Nothing is persisted to the database (pure what-if analysis).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SimulationService {

    private final ModelClient modelClient;

    /**
     * Execute a simulation scenario and return the AI predictions.
     * @param request User-supplied weather/time parameters
     * @return SimulationResult with predicted solar, electrical, and thermal values
     */
    public SimulationResult runSimulation(SimulationRequest request) {
        log.info("--- [SIMULATION] Running scenario: T={}°C, Irr={} W/m², Hour={}, Season={}",
                request.ambientTemp(), request.irradiance(), request.hour(), request.season());

        //build a synthetic telemetry record — no locationId needed for simulation
        WeatherTelemetry syntheticTelemetry = new WeatherTelemetry(
                LocalDateTime.now(),
                request.ambientTemp(),
                request.irradiance(),
                request.humidity(),
                request.windSpeed(),
                request.hour(),
                request.month(),
                request.season(),
                "weekend".equalsIgnoreCase(request.dayType()),
                0,     // dayOfWeek not critical for inference
                null,  // no location in simulation mode
                "simulation"
        );

        //call gRPC models directly — same chain as the real pipeline
        float solarKwh = modelClient.getSolarYield(syntheticTelemetry);
        DemandResponse demand = modelClient.getVillageDemand(syntheticTelemetry);

        double elecKw   = demand.getElectricalDemandKw();
        double thermKwh = demand.getThermalDemandKw();
        double totalDemand = elecKw + thermKwh;
        double efficiency  = totalDemand > 0 ? (solarKwh / totalDemand) * 100 : 0.0;

        log.info("--- [SIMULATION] Result: Solar={} kWh, Elec={} kW, Therm={} kW, Eff={}%",
                solarKwh, elecKw, thermKwh, String.format("%.1f", efficiency));

        return new SimulationResult(request, solarKwh, elecKw, thermKwh, efficiency);
    }
}
