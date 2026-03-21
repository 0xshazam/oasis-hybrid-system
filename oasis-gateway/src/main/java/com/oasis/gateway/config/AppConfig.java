package com.oasis.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

/**
 * Provides shared HTTP infrastructure beans
 */
@Configuration
public class AppConfig {

    /**
     * RestTemplate used by WeatherApiService to call the Open-Meteo API
     */
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
