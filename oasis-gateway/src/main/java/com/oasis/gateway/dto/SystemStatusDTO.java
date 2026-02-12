package com.oasis.gateway.dto;

public record SystemStatusDTO(
        String kafka,           // connected | disconnected | degraded
        String grpc,            // Renamed from brain
        String database,        // Renamed from postgres
        String lastUpdate       // ISO 8601 timestamp
) {}
