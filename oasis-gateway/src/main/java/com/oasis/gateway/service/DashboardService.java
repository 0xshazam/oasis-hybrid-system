package com.oasis.gateway.service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

import com.oasis.gateway.dto.ActiveLocationDTO;
import com.oasis.gateway.dto.ForecastDTO;
import com.oasis.gateway.dto.KPIMetricsDTO;
import com.oasis.gateway.dto.WeatherDTO;
import com.oasis.gateway.model.Location;
import com.oasis.gateway.model.PredictedEnergyFact;
import com.oasis.gateway.repository.FactRepository;
import com.oasis.gateway.repository.LocationRepository;
import com.oasis.gateway.repository.WeatherRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Service layer for dashboard data
 * Handles KPI calculations, weather data, and forecast transformations
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final FactRepository factRepository;
    private final WeatherRepository weatherRepository;
    private final LocationRepository locationRepository;

    /**
     * Get current KPI metrics with efficiency calculation
     * @return KPIMetricsDTO with latest values and calculated efficiency
     */
    public KPIMetricsDTO getCurrentKPIs() {
        double solar = factRepository
            .findTopByEnergyTypeOrderByTimestampDesc("SOLAR_PV")
            .map(PredictedEnergyFact::getPredictedValue)
            .orElse(0.0);

        double elec = factRepository
            .findTopByEnergyTypeOrderByTimestampDesc("ELEC_DEMAND")
            .map(PredictedEnergyFact::getPredictedValue)
            .orElse(0.0);

        double therm = factRepository
            .findTopByEnergyTypeOrderByTimestampDesc("THERM_DEMAND")
            .map(PredictedEnergyFact::getPredictedValue)
            .orElse(0.0);

        // Calculate efficiency: (production / total_demand) * 100
        double totalDemand = elec + therm;
        double efficiency = totalDemand > 0 ? (solar / totalDemand) * 100 : 0.0;

        log.debug("KPIs - Solar: {}, Elec: {}, Thermal: {}, Efficiency: {}%", 
                  solar, elec, therm, efficiency);

        return new KPIMetricsDTO(solar, elec, therm, efficiency);
    }

    /**
     * Returns the currently active location, falling back to first available.
     */
    public ActiveLocationDTO getActiveLocation() {
        List<Location> active = locationRepository.findByActiveTrue();
        Location loc = active.isEmpty()
                ? locationRepository.findAll().stream().findFirst().orElse(null)
                : active.get(0);

        if (loc == null) return new ActiveLocationDTO(null, "Unknown", 0, 0);
        return new ActiveLocationDTO(loc.getId(), loc.getName(), loc.getLatitude(), loc.getLongitude());
    }

    /**
     * Get current weather data
     * @return WeatherDTO with latest weather telemetry
     */
    public WeatherDTO getCurrentWeather() {
        return weatherRepository.findTopByOrderByDtDesc()
            .map(w -> new WeatherDTO(
                w.getT2m(),
                w.getAllskySfcSwDwn(),
                w.getRh2m(),
                w.getWs10m()
            ))
            .orElseGet(() -> {
                log.warn("No weather data available, returning zeros");
                return new WeatherDTO(0, 0, 0, 0);
            });
    }

    /**
     * Get 24-hour forecast with pivoted data structure
     * NOTE: Since CSV data is historical, this fetches the LATEST 24 hours from the database
     * rather than future predictions from now()
     * @return List of ForecastDTO with one entry per timestamp
     */
    public List<ForecastDTO> get24HourForecast() {
        // Find the latest timestamp in the database
        Optional<PredictedEnergyFact> latestFact = factRepository
            .findTopByOrderByTimestampDesc();
        
        if (latestFact.isEmpty()) {
            log.warn("No predictions found in database");
            return Collections.emptyList();
        }
        
        LocalDateTime end = latestFact.get().getTimestamp();
        LocalDateTime start = end.minusHours(24);
        
        List<PredictedEnergyFact> facts = factRepository.findNext24Hours(start, end);
        
        log.debug("Found {} predictions for 24-hour period from {} to {}", 
                  facts.size(), start, end);

        return pivotForecast(facts);
    }

    /**
     * Transform flat list of facts into pivoted forecast structure
     * Groups by timestamp and creates one ForecastDTO per unique timestamp
     * @param facts List of predicted energy facts
     * @return Pivoted list of forecast entries
     */
    private List<ForecastDTO> pivotForecast(List<PredictedEnergyFact> facts) {
        // Group facts by timestamp, then by energy type
        Map<LocalDateTime, Map<String, Double>> grouped = facts.stream()
            .collect(Collectors.groupingBy(
                PredictedEnergyFact::getTimestamp,
                Collectors.toMap(
                    PredictedEnergyFact::getEnergyType,
                    PredictedEnergyFact::getPredictedValue,
                    (existing, replacement) -> replacement  // Handle duplicate keys
                )
            ));

        // Convert to ForecastDTO list, sorted by timestamp
        return grouped.entrySet().stream()
            .map(entry -> new ForecastDTO(
                entry.getKey().toString(),
                entry.getValue().getOrDefault("SOLAR_PV", 0.0),
                entry.getValue().getOrDefault("ELEC_DEMAND", 0.0),
                entry.getValue().getOrDefault("THERM_DEMAND", 0.0)
            ))
            .sorted(Comparator.comparing(ForecastDTO::timestamp))
            .limit(24)  // Ensure only 24 hours
            .toList();
    }
}
