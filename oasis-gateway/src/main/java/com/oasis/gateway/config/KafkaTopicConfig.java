package com.oasis.gateway.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaTopicConfig {
    // 3 partitions allow for scaling consumers later
    // 1 replica because we have 1 broker (in Docker)
    @Bean
    public NewTopic weatherTelemetryTopic() {
        return TopicBuilder.name("weather.telemetry")
                .partitions(3)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic villageDemandFactsTopic() {
        return TopicBuilder.name("village.demand.facts")
                .partitions(3)
                .replicas(1)
                .build();
    }

    @Bean
    public NewTopic solarProductionFactsTopic() {
        return TopicBuilder.name("solar.production.facts")
                .partitions(3)
                .replicas(1)
                .build();
    }
}
