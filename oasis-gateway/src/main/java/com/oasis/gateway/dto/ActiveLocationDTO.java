package com.oasis.gateway.dto;

/**
 * Active location info embedded in dashboard responses
 */
public record ActiveLocationDTO(
        Long id,
        String name,
        double latitude,
        double longitude
) {}
