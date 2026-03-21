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
     * Accepts weather/time parameters and returns AI model predictions.
     * No data is persisted — this is purely stateless inference.
     */
    @PostMapping("/run")
    public ResponseEntity<SimulationResult> runSimulation(@RequestBody SimulationRequest request) {
        log.info("Simulation request received");
        SimulationResult result = simulationService.runSimulation(request);
        return ResponseEntity.ok(result);
    }

    /**
     * Returns sensible default parameters for the simulation form.
     * Used by the UI to pre-fill sliders on first load.
     */
    @GetMapping("/defaults")
    public ResponseEntity<SimulationRequest> getDefaults() {
        //typical summer midday conditions in Morocco
        SimulationRequest defaults = new SimulationRequest(
                32f,     // temperature °C
                750f,    // irradiance W/m²
                40f,     // humidity %
                3.5f,    // wind speed m/s
                12,      // hour (noon)
                7,       // month (July)
                "summer",
                "weekday"
        );
        return ResponseEntity.ok(defaults);
    }
}
