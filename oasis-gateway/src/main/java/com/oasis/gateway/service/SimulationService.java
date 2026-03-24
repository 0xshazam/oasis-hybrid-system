package com.oasis.gateway.service;

import com.oasis.gateway.dto.AgentActionDto;
import com.oasis.gateway.dto.SimulationRequest;
import com.oasis.gateway.dto.SimulationResult;
import com.oasis.gateway.grpc.ModelClient;
import com.oasis.gateway.model.WeatherTelemetry;
import com.oasis.grpc.AgentActionRequest;
import com.oasis.grpc.AgentActionResponse;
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
        log.info("--- [SIMULATION] Running scenario: T={}°C, SOC={}%, T_Core={}°C",
                request.ambientTemp(), request.soc(), request.tCore());

        //build a synthetic telemetry record — no locationId needed for simulation
        WeatherTelemetry syntheticTelemetry = new WeatherTelemetry(
                LocalDateTime.now(), request.ambientTemp(), request.irradiance(),
                request.humidity(), request.windSpeed(), request.hour(),
                request.month(), request.season(), "weekend".equalsIgnoreCase(request.dayType()),
                0, null, "simulation"
        );

        //call gRPC models directly — same chain as the real pipeline
        float solarKwh = modelClient.getSolarYield(syntheticTelemetry);
        DemandResponse demand = modelClient.getVillageDemand(syntheticTelemetry);

        //preparing the result since they will be used for the RL agent as entries
        double netEnergy = solarKwh - demand.getElectricalDemandKw();
        // Calculate cyclical time features based on the simulated month
        int dayOfYear = (request.month() - 1) * 30 + 15; // Approximate middle of the month
        float sinYear = (float) Math.sin(2 * Math.PI * dayOfYear / 365.0);
        float cosYear = (float) Math.cos(2 * Math.PI * dayOfYear / 365.0);

        //sending the request to the agent now
        AgentActionRequest agentRequest = AgentActionRequest.newBuilder()
                .setSoc(request.soc())
                .setTCore(request.tCore())
                .setTShell(request.tShell())
                .setPvKw(solarKwh)
                .setElecDemand((float) demand.getElectricalDemandKw())
                .setThermDemand((float) demand.getThermalDemandKw())
                .setNetEnergy((float) netEnergy)
                .setAmbientTemp(request.ambientTemp())
                .setSinYear(sinYear)
                .setCosYear(cosYear)
                .build();

        //now getting the decision
        AgentActionResponse agentAction = modelClient.getAgentDecision(agentRequest);

        // Convert protobuf to plain DTO (Jackson can't serialize protobuf objects)
        AgentActionDto agentDto = new AgentActionDto(
                agentAction.getFlowBatt(),
                agentAction.getResistorSwitch(),
                agentAction.getValvePct(),
                agentAction.getExplanation()
        );

        //final calculations
        double totalDemand = demand.getElectricalDemandKw() + demand.getThermalDemandKw();
        double efficiency = totalDemand > 0 ? (solarKwh / totalDemand) * 100 : 0.0;

        return new SimulationResult(request, solarKwh, demand.getElectricalDemandKw(),
                demand.getThermalDemandKw(), efficiency, agentDto);
    }
}
