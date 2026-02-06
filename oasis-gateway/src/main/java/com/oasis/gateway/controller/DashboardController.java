package com.oasis.gateway.controller;

import com.oasis.gateway.dto.DashboardPayload;
import com.oasis.gateway.dto.KPIMetricsDTO;
import com.oasis.gateway.dto.SystemStatusDTO;
import com.oasis.gateway.model.PredictedEnergyFact;
import com.oasis.gateway.repository.FactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/facts/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    private final FactRepository factRepository;

    @GetMapping
    public ResponseEntity<DashboardPayload> getSnapshot() {
        // Fetch the last 60 records to ensure we have enough data points for all types
        List<PredictedEnergyFact> history = factRepository.findTop60ByOrderByTimestampDesc();

        KPIMetricsDTO metrics = calculateMetrics(history);
        SystemStatusDTO health = new SystemStatusDTO("online", "online", "online");

        return ResponseEntity.ok(new DashboardPayload(metrics, history, health));
    }

    private KPIMetricsDTO calculateMetrics(List<PredictedEnergyFact> history) {
        // Filter the history to find the most recent predictedValue for each type
        double solar = history.stream()
                .filter(f -> "SOLAR_PV".equals(f.getEnergyType()))
                .findFirst()
                .map(PredictedEnergyFact::getPredictedValue)
                .orElse(0.0);

        double elec = history.stream()
                .filter(f -> "ELEC_DEMAND".equals(f.getEnergyType()))
                .findFirst()
                .map(PredictedEnergyFact::getPredictedValue)
                .orElse(0.0);

        double therm = history.stream()
                .filter(f -> "THERM_DEMAND".equals(f.getEnergyType()))
                .findFirst()
                .map(PredictedEnergyFact::getPredictedValue)
                .orElse(0.0);

        return new KPIMetricsDTO(solar, elec, therm, "kW");
    }
}
