package com.oasis.gateway.controller;

import com.oasis.gateway.dto.SimulationRequest;
import com.oasis.gateway.dto.SimulationResult;
import com.oasis.gateway.service.SimulationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller exposing the Digital Twin simulation endpoint.
 * The frontend sends a scenario via POST and receives AI predictions immediately.
 */
@Slf4j
@RestController
@RequestMapping("/api/simulation")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SimulationController {

    private final SimulationService simulationService;

    /**
     * Run a "what-if" simulation scenario.
     * Accepts weather/time parameters AND system state (SOC, Temperatures).
     * Returns AI model predictions plus the Agent's decision and explanation.
     */
    @PostMapping("/run")
    public ResponseEntity<SimulationResult> runSimulation(@RequestBody SimulationRequest request) {
        log.info("--- [SIMULATION] New request received for Hour: {}, SOC: {}% ---",
                request.hour(), (request.soc() * 100));

        SimulationResult result = simulationService.runSimulation(request);
        return ResponseEntity.ok(result);
    }

    /**
     * Returns sensible default parameters for the simulation form.
     * Updated to include default values for the RL Agent sliders.
     */
    @GetMapping("/defaults")
    public ResponseEntity<SimulationRequest> getDefaults() {
        // typical summer midday conditions in Morocco with a healthy battery state
        SimulationRequest defaults = new SimulationRequest(
                32f,     // temperature °C
                750f,    // irradiance W/m²
                40f,     // humidity %
                3.5f,    // wind speed m/s
                12,      // hour (noon)
                7,       // month (July)
                "summer",
                "weekday",
                0.85f,   // soc (85% default)
                450.0f,  // tCore (Sable chaud)
                250.0f   // tShell
        );
        return ResponseEntity.ok(defaults);
    }
}