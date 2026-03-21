package com.oasis.gateway.controller;

import java.time.LocalDateTime;

import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.oasis.gateway.dto.ActiveLocationDTO;
import com.oasis.gateway.dto.DashboardCurrentResponse;
import com.oasis.gateway.dto.ForecastDTO;
import com.oasis.gateway.dto.KPIMetricsDTO;
import com.oasis.gateway.dto.SystemStatusDTO;
import com.oasis.gateway.dto.WeatherDTO;
import com.oasis.gateway.service.DashboardService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * REST Controller for Oasis Digital Twin Dashboard
 * Provides endpoints for real-time energy monitoring and forecasting
 */
@Slf4j
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DashboardController {

    private final DashboardService dashboardService;

    /**
     * Get current dashboard snapshot with KPIs, weather, and system status
     * @return Combined response with all current data
     */
    @GetMapping("/current")
    public ResponseEntity<DashboardCurrentResponse> getCurrent() {
        log.info("Fetching current dashboard data");
        
        KPIMetricsDTO kpis = dashboardService.getCurrentKPIs();
        WeatherDTO weather = dashboardService.getCurrentWeather();
        SystemStatusDTO status = new SystemStatusDTO(
            "connected",
            "connected",
            "connected",
            LocalDateTime.now().toString()
        );
        ActiveLocationDTO location = dashboardService.getActiveLocation();

        DashboardCurrentResponse response = new DashboardCurrentResponse(kpis, weather, status, location);
        log.debug("Returning current dashboard: KPIs={}, Weather={}", kpis, weather);
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * Get 24-hour energy forecast
     * @return List of timestamped predictions for solar, electrical, and thermal energy
     */
    @GetMapping("/forecast")
    public ResponseEntity<List<ForecastDTO>> getForecast() {
        log.info("Fetching 24-hour forecast");
        
        List<ForecastDTO> forecast = dashboardService.get24HourForecast();
        log.debug("Returning {} forecast entries", forecast.size());
        
        return ResponseEntity.ok(forecast);
    }
    
    /**
     * Get current weather conditions
     * @return Weather data (temperature, irradiance, humidity, wind speed)
     */
    @GetMapping("/weather")
    public ResponseEntity<WeatherDTO> getWeather() {
        log.info("Fetching current weather");
        
        WeatherDTO weather = dashboardService.getCurrentWeather();
        log.debug("Returning weather: {}", weather);
        
        return ResponseEntity.ok(weather);
    }
}
