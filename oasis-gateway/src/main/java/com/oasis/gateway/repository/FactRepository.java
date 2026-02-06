package com.oasis.gateway.repository;

import com.oasis.gateway.model.PredictedEnergyFact;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FactRepository extends JpaRepository<PredictedEnergyFact, Long> {
    List<PredictedEnergyFact> findTop60ByOrderByTimestampDesc();
}
