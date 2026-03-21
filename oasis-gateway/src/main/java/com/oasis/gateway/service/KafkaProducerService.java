package com.oasis.gateway.service;

import com.oasis.gateway.model.WeatherTelemetry;
import com.oasis.gateway.model.ConsumptionCsvBean;
import com.oasis.gateway.model.ProductionCsvBean;
import com.opencsv.bean.CsvToBeanBuilder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.io.InputStreamReader;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Iterator;

@Slf4j
@Service
@RequiredArgsConstructor
// CSV producer is only active when oasis.data-source=csv
@ConditionalOnProperty(name = "oasis.data-source", havingValue = "csv")
public class KafkaProducerService {

    private final KafkaTemplate<String, Object> kafkaTemplate;
    private Iterator<ConsumptionCsvBean> consumptionIterator;
    private Iterator<ProductionCsvBean> productionIterator;
    private final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @PostConstruct
    public void init() {
        try {
            var consStream = getClass().getClassLoader().getResourceAsStream("data/consumption.csv");
            var prodStream = getClass().getClassLoader().getResourceAsStream("data/production.csv");

            if (consStream == null || prodStream == null) {
                throw new RuntimeException("CSV files missing in resources/data/");
            }

            this.consumptionIterator = new CsvToBeanBuilder<ConsumptionCsvBean>(new InputStreamReader(consStream))
                    .withType(ConsumptionCsvBean.class)
                    .build()
                    .iterator();

            this.productionIterator = new CsvToBeanBuilder<ProductionCsvBean>(new InputStreamReader(prodStream))
                    .withType(ProductionCsvBean.class)
                    .build()
                    .iterator();

            log.info("--- [STREAMS SYNCHRONIZED AND READY] ---");
        } catch (Exception e) {
            log.error("Initialization failed: {}", e.getMessage());
        }
    }

    @Scheduled(fixedRate = 5000)
    public void produceEvent() {
        if (consumptionIterator.hasNext() && productionIterator.hasNext()) {
            ConsumptionCsvBean cRow = consumptionIterator.next();
            ProductionCsvBean pRow = productionIterator.next();

            // 1. Create the Weather Event (The "Pulse" for the AI)
            WeatherTelemetry telemetry = new WeatherTelemetry(
                    LocalDateTime.parse(cRow.getDt(), formatter),
                    cRow.getTemperature(),
                    cRow.getIrradiance(),
                    cRow.getHumidity(),
                    cRow.getWindSpeed(),
                    cRow.getHour(),
                    cRow.getMonth(),
                    cRow.getSeason(),
                    cRow.getIsWeekend() == 1,
                    cRow.getDayOfWeek(),
                    null,      // no location entity in CSV mode
                    "csv-demo" // logical source label
            );

            // 2. Publish to Kafka
            kafkaTemplate.send("weather.telemetry", cRow.getDt(), telemetry);

            log.info(">>> Sync Stream: {} | Solar Actual: {} | Elec Actual: {}",
                    cRow.getDt(), pRow.getActualSolar(), cRow.getActualElec());
        }
    }
}