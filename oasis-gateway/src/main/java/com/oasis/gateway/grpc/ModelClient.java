package com.oasis.gateway.grpc;

import com.oasis.gateway.model.WeatherTelemetry;
import com.oasis.grpc.*;
import net.devh.boot.grpc.client.inject.GrpcClient;
import org.springframework.stereotype.Service;

@Service
public class ModelClient {

    @GrpcClient("oasis-brain")
    private OasisModelServiceGrpc.OasisModelServiceBlockingStub brainStub;

    public float getSolarYield(WeatherTelemetry t) {
        SolarRequest request = SolarRequest.newBuilder()
                .setIrradiance(t.allskySfcSwDwn())
                .setTemperature((int) t.t2m())
                .setHour(t.hour())
                .setMonth(t.month())
                .build();
        return brainStub.predictSolarProduction(request).getPredictedKwh();
    }

    public DemandResponse getVillageDemand(WeatherTelemetry t) {
        DemandRequest request = DemandRequest.newBuilder()
                .setAmbientTemp(t.t2m())
                .setIrradiance(t.allskySfcSwDwn())
                .setHumidity(t.rh2m())
                .setWindSpeed(t.ws10m())
                .setHour(t.hour())
                .setMonth(t.month())
                .setDayType(t.isWeekend() ? DayType.WEEKEND : DayType.WEEKDAY) // Using proto Enum
                .setSeason(mapSeason(t.season()))
                .build();
        return brainStub.predictVillageDemand(request);
    }

    private Season mapSeason(String s) {
        return switch (s.toLowerCase()) {
            case "winter" -> Season.WINTER;
            case "spring" -> Season.SPRING;
            case "summer" -> Season.SUMMER;
            default -> Season.AUTUMN; // Proto uses AUTUMN
        };
    }
}