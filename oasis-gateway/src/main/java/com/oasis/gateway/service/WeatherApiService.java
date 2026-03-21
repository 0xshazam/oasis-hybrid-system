package com.oasis.gateway.service;

import com.oasis.gateway.model.Location;
import com.oasis.gateway.model.WeatherTelemetry;
import com.oasis.gateway.repository.LocationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Map;

/**
 * Polls the Open-Meteo API for each active Location and publishes
 * a WeatherTelemetry event to Kafka so the AI inference chain can process it.
 * Active only when oasis.data-source=api (the default).
 */
@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "oasis.data-source", havingValue = "api", matchIfMissing = true)
public class WeatherApiService {

    private static final String OPEN_METEO_URL =
            "https://api.open-meteo.com/v1/forecast" +
            "?latitude={lat}&longitude={lon}" +
            "&current=temperature_2m,relativehumidity_2m,windspeed_10m,shortwave_radiation" +
            "&timezone=auto";   // 'auto' lets Open-Meteo derive timezone from coordinates — avoids encoding issues

    private final LocationRepository locationRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final RestTemplate restTemplate;

    /**
     * Runs every N milliseconds (configurable via oasis.weather-api.poll-interval-ms).
     * Fetches live weather for every active location and feeds the Kafka pipeline.
     */
    @Scheduled(fixedRateString = "${oasis.weather-api.poll-interval-ms:900000}")
    public void fetchAndPublishAll() {
        List<Location> activeLocations = locationRepository.findByActiveTrue();

        if (activeLocations.isEmpty()) {
            log.warn("--- [WEATHER API] No active locations found. Skipping poll. ---");
            return;
        }

        log.info("--- [WEATHER API] Polling {} location(s) ---", activeLocations.size());
        activeLocations.forEach(this::fetchAndPublish);
    }

    private void fetchAndPublish(Location location) {
        try {
            //call the Open-Meteo REST API with the location's coordinates
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.getForObject(
                    OPEN_METEO_URL,
                    Map.class,
                    location.getLatitude(),
                    location.getLongitude()
            );

            if (response == null) {
                log.error("[WEATHER API] Null response for location: {}", location.getName());
                return;
            }

            WeatherTelemetry telemetry = mapToTelemetry(response, location);
            kafkaTemplate.send("weather.telemetry", location.getName(), telemetry);

            log.info(">>> [WEATHER API] Published live data for {} | T={} | Irr={}",
                    location.getName(),
                    telemetry.t2m(),
                    telemetry.allskySfcSwDwn());

        } catch (Exception e) {
            log.error("[WEATHER API] Failed to fetch/publish for location {}: {}", location.getName(), e.getMessage());
        }
    }

    /**
     * Maps the Open-Meteo JSON response to our internal WeatherTelemetry record.
     * Derives temporal features (hour, month, season, dayOfWeek) from current time in Morocco timezone.
     */
    @SuppressWarnings("unchecked")
    private WeatherTelemetry mapToTelemetry(Map<String, Object> response, Location location) {
        Map<String, Object> current = (Map<String, Object>) response.get("current");

        float temperature  = toFloat(current.get("temperature_2m"));
        float humidity     = toFloat(current.get("relativehumidity_2m"));
        float windSpeed    = toFloat(current.get("windspeed_10m"));
        float irradiance   = toFloat(current.get("shortwave_radiation"));

        //derive temporal features from the current Morocco time
        ZonedDateTime now = ZonedDateTime.now(ZoneId.of("Africa/Casablanca"));
        int hour       = now.getHour();
        int month      = now.getMonthValue();
        int dayOfWeek  = now.getDayOfWeek().getValue() % 7; // 0=Sunday, 6=Saturday
        boolean isWeekend = dayOfWeek == 0 || dayOfWeek == 6;
        String season  = deriveSeason(month);

        return new WeatherTelemetry(
                LocalDateTime.now(),
                temperature,
                irradiance,
                humidity,
                windSpeed,
                hour,
                month,
                season,
                isWeekend,
                dayOfWeek,
                location.getId(),
                location.getName()
        );
    }

    /**
     * Derives the meteorological season from the month number, adapted for Morocco's climate.
     */
    private String deriveSeason(int month) {
        return switch (month) {
            case 12, 1, 2 -> "winter";
            case  3, 4, 5 -> "spring";
            case  6, 7, 8 -> "summer";
            default        -> "autumn";
        };
    }

    private float toFloat(Object value) {
        if (value == null) return 0f;
        return ((Number) value).floatValue();
    }
}
