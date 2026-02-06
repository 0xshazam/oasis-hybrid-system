package com.oasis.gateway.service;

import com.oasis.gateway.grpc.ModelClient;
import com.oasis.gateway.model.WeatherTelemetry;
import com.oasis.gateway.model.PredictedEnergyFact;
import com.oasis.gateway.repository.FactRepository;
import com.oasis.grpc.DemandResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaConsumerService {

    private final ModelClient modelClient;
    private final FactRepository factRepository;

    @KafkaListener(topics = "weather.telemetry", groupId = "oasis-orchestrator")
    public void processWeatherEvent(WeatherTelemetry telemetry) {
        log.info("<<< Received Weather for {}. Processing hybrid inference...", telemetry.dt());

        try {
            //now we get solar prediction via the grpc
            float solarYield = modelClient.getSolarYield(telemetry);
            saveFact(telemetry.dt(), "SOLAR_PV", (double) solarYield, "kWh");

            //getting the village demand
            DemandResponse demand = modelClient.getVillageDemand(telemetry);
            saveFact(telemetry.dt(), "ELEC_DEMAND", (double) demand.getElectricalDemandKw(), "kW");
            saveFact(telemetry.dt(), "THERM_DEMAND", (double) demand.getThermalDemandKw(), "kW");

            log.info("Successfully processed and saved all predictions for {}", telemetry.dt());

        } catch (Exception e) {
            log.error("Failed to complete hybrid inference loop: {}", e.getMessage());
        }
    }

    //saving the row as a fact in the database for using it later in the UI
    private void saveFact(LocalDateTime ts, String type, Double value, String unit) {
        PredictedEnergyFact fact = PredictedEnergyFact.builder()
                .timestamp(ts)
                .energyType(type)
                .predictedValue(value)
                .unit(unit)
                .build();

        factRepository.save(fact);
    }
}