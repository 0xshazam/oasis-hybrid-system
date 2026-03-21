package com.oasis.gateway.service;

import java.time.LocalDateTime;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import com.oasis.gateway.grpc.ModelClient;
import com.oasis.gateway.model.PredictedEnergyFact;
import com.oasis.gateway.model.WeatherTelemetry;
import com.oasis.gateway.model.WeatherTelemetryEntity;
import com.oasis.gateway.repository.FactRepository;
import com.oasis.gateway.repository.WeatherRepository;
import com.oasis.grpc.DemandResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaConsumerService {

    private final ModelClient modelClient;
    private final FactRepository factRepository;
    private final WeatherRepository weatherRepository;

    @KafkaListener(topics = "weather.telemetry", groupId = "oasis-orchestrator")
    public void processWeatherEvent(WeatherTelemetry telemetry) {
        log.info("<<< Received Weather for {}. Processing hybrid inference...", telemetry.dt());

        try {
            // Persist weather telemetry to database
            saveWeather(telemetry);

            //now we get solar prediction via the grpc
            float solarYield = modelClient.getSolarYield(telemetry);
            saveFact(telemetry.dt(), "SOLAR_PV", (double) solarYield, "kWh", telemetry.locationId());

            //getting the village demand
            DemandResponse demand = modelClient.getVillageDemand(telemetry);
            saveFact(telemetry.dt(), "ELEC_DEMAND", (double) demand.getElectricalDemandKw(), "kW", telemetry.locationId());
            saveFact(telemetry.dt(), "THERM_DEMAND", (double) demand.getThermalDemandKw(), "kW", telemetry.locationId());

            log.info("Successfully processed and saved all predictions for {}", telemetry.dt());

        } catch (Exception e) {
            log.error("Failed to complete hybrid inference loop: {}", e.getMessage());
        }
    }

    //saving the row as a fact in the database for using it later in the UI
    private void saveFact(LocalDateTime ts, String type, Double value, String unit, Long locationId) {
        PredictedEnergyFact fact = PredictedEnergyFact.builder()
                .timestamp(ts)
                .energyType(type)
                .predictedValue(value)
                .unit(unit)
                .locationId(locationId)
                .build();

        factRepository.save(fact);
    }

    //saving weather telemetry to database
    private void saveWeather(WeatherTelemetry telemetry) {
        WeatherTelemetryEntity entity = WeatherTelemetryEntity.builder()
                .dt(telemetry.dt())
                .locationId(telemetry.locationId())
                .t2m(telemetry.t2m())
                .allskySfcSwDwn(telemetry.allskySfcSwDwn())
                .rh2m(telemetry.rh2m())
                .ws10m(telemetry.ws10m())
                .hour(telemetry.hour())
                .month(telemetry.month())
                .season(telemetry.season())
                .isWeekend(telemetry.isWeekend())
                .dayOfWeek(telemetry.dayOfWeek())
                .build();

        weatherRepository.save(entity);
        log.debug("Persisted weather telemetry for {} [location={}]", telemetry.dt(), telemetry.locationName());
    }
}
