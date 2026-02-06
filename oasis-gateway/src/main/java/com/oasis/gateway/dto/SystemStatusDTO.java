package com.oasis.gateway.dto;

public record SystemStatusDTO(
        String kafka,
        String brain,
        String postgres
) {}
