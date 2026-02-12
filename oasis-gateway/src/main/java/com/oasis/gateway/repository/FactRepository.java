package com.oasis.gateway.repository;

import java.time.LocalDateTime;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.oasis.gateway.model.PredictedEnergyFact;

public interface FactRepository extends JpaRepository<PredictedEnergyFact, Long> {
    
    /**
     * Find last 60 records ordered by timestamp descending
     * @return List of the most recent 60 predictions
     */
    List<PredictedEnergyFact> findTop60ByOrderByTimestampDesc();
    
    /**
     * Find next 24 hours of predictions from a given start time
     * @param now Start time
     * @param end End time (usually now + 24 hours)
     * @return List of predictions in the next 24 hours
     */
    @Query("SELECT f FROM PredictedEnergyFact f " +
           "WHERE f.timestamp >= :now AND f.timestamp < :end " +
           "ORDER BY f.timestamp ASC")
    List<PredictedEnergyFact> findNext24Hours(
        @Param("now") LocalDateTime now,
        @Param("end") LocalDateTime end
    );
    
    /**
     * Find the most recent prediction for a specific energy type
     * @param energyType Energy type (SOLAR_PV, ELEC_DEMAND, THERM_DEMAND)
     * @return Optional containing the latest prediction for the given type
     */
    Optional<PredictedEnergyFact> findTopByEnergyTypeOrderByTimestampDesc(String energyType);
    
    /**
     * Find the absolute latest prediction in the database (any energy type)
     * Used to determine the most recent timestamp for historical data queries
     * @return Optional containing the latest prediction
     */
    Optional<PredictedEnergyFact> findTopByOrderByTimestampDesc();
}
